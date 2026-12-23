# Base de données

La base PostgreSQL (Supabase) compte 20 tables, organisées en cinq domaines : catalogue et équipe, réservations et paiements, planning et disponibilités, retraites, réglages et technique. Seul le serveur Next.js y accède, avec le rôle `service_role` : RLS est activé sur toutes les tables, sans aucune policy. Les règles critiques (places, chevauchements, qualifications) sont garanties par la base elle-même, pas seulement par l'application.

Source : les fichiers SQL de `supabase/migrations`.

**Lecture des diagrammes**

- Trait plein : clé étrangère réelle. Trait pointillé : lien logique, sans clé étrangère.
- `||` exactement un, `|o` zéro ou un, `o{` zéro ou plusieurs.
- `PK` clé primaire (composée si plusieurs colonnes la portent), `FK` clé étrangère, `UK` valeur unique.
- Dans les diagrammes par domaine, une table sans colonnes est détaillée dans un autre domaine.

## Vue d'ensemble

```mermaid
erDiagram
    activity_categories ||--o{ activities : "classe"
    activities ||--o{ staff_activities : ""
    staff_profiles ||--o{ staff_activities : "qualifié pour"
    staff_profiles ||--o{ availability_rules : "travaille"
    staff_profiles ||--o{ availability_exceptions : "s'absente"
    staff_profiles ||--o{ staff_commitments : "est occupé"
    activities ||--o{ class_sessions : "planifiée en"
    staff_profiles ||--o{ class_sessions : "anime"
    class_sessions ||--o{ class_bookings : "reçoit"
    customers ||--o{ class_bookings : "réserve"
    activities ||--o{ individual_appointments : "réservée en"
    staff_profiles ||--o{ individual_appointments : "assure"
    customers ||--o{ individual_appointments : "réserve"
    class_bookings |o--o| payments : "payée par"
    individual_appointments |o--o| payments : "payé par"
    retreat_programs ||--o{ retreat_sessions : "a pour dates"
    retreat_programs ||--o{ retreat_activities : "inclut"
    activities ||--o{ retreat_activities : ""
    retreat_programs ||--o{ retreat_staff : "encadré par"
    staff_profiles ||--o{ retreat_staff : ""
    retreat_programs |o--o{ custom_retreat_requests : "inspire"
    customers ||--o{ custom_retreat_requests : "demande"
    studio_settings
    opening_hours
    rate_limit_events
```

`studio_settings`, `opening_hours` et `rate_limit_events` n'ont aucune relation. Le lien logique de `staff_commitments` vers sa source est décrit dans [Planning et disponibilités](#planning-et-disponibilités).

## Catalogue et équipe

```mermaid
erDiagram
    activity_categories ||--o{ activities : "classe"
    activities ||--o{ staff_activities : "enseignée par"
    staff_profiles ||--o{ staff_activities : "qualifié pour"

    activity_categories {
        uuid id PK
        text slug UK
        text name
        int sort_order
    }
    activities {
        uuid id PK
        uuid category_id FK
        text slug UK
        text name
        activity_format format "group ou individual"
        int duration_minutes
        int price_cents
        int capacity "null si individual"
        boolean active
    }
    staff_activities {
        uuid staff_id PK, FK
        uuid activity_id PK, FK
    }
    staff_profiles {
        uuid id PK
        text slug UK
        text name
        text role
        text[] specialties
        text[] languages
        boolean active
    }
```

`staff_activities` est la table de jointure des qualifications : qui peut assurer quelle activité.

## Réservations et paiements

```mermaid
erDiagram
    activities ||--o{ class_sessions : "planifiée en"
    staff_profiles ||--o{ class_sessions : "anime"
    activities ||--o{ individual_appointments : "réservée en"
    staff_profiles ||--o{ individual_appointments : "assure"
    class_sessions ||--o{ class_bookings : "reçoit"
    customers ||--o{ class_bookings : "réserve"
    customers ||--o{ individual_appointments : "réserve"
    class_bookings |o--o| payments : "payée par"
    individual_appointments |o--o| payments : "payé par"

    class_sessions {
        uuid id PK
        uuid activity_id FK
        uuid staff_id FK
        timestamptz starts_at
        timestamptz ends_at
        int capacity
        int price_cents
        session_status status
    }
    customers {
        uuid id PK
        text name
        text email UK "en minuscules"
        boolean is_demo
    }
    class_bookings {
        uuid id PK
        text reference UK "OC-..."
        uuid session_id FK
        uuid customer_id FK
        booking_status status
        int price_cents
        uuid idempotency_key UK "nullable"
    }
    individual_appointments {
        uuid id PK
        text reference UK "OS-..."
        uuid activity_id FK
        uuid staff_id FK
        uuid customer_id FK
        timestamptz starts_at
        timestamptz ends_at
        int buffer_minutes "figé à la création"
        boolean auto_assigned
        booking_status status
        int price_cents
        uuid idempotency_key UK "nullable"
    }
    payments {
        uuid id PK
        uuid class_booking_id FK, UK "nullable"
        uuid appointment_id FK, UK "nullable"
        int amount_cents
        text provider "toujours simulated"
        payment_status status
    }
```

Un paiement concerne soit un cours, soit un rendez-vous : une contrainte `check` impose qu'une seule des deux clés `class_booking_id` et `appointment_id` soit renseignée. La vue `class_session_overview` ajoute à chaque séance le nombre de places réservées (`booked`) et restantes (`remaining`).

## Planning et disponibilités

```mermaid
erDiagram
    staff_profiles ||--o{ availability_rules : "travaille"
    staff_profiles ||--o{ availability_exceptions : "s'absente"
    staff_profiles ||--o{ staff_commitments : "est occupé"
    class_sessions |o..o| staff_commitments : "source_id (sans FK)"
    individual_appointments |o..o| staff_commitments : "source_id (sans FK)"
    retreat_sessions |o..o{ staff_commitments : "source_id (sans FK)"

    availability_rules {
        uuid id PK
        uuid staff_id FK
        int weekday "0 = dimanche"
        time start_time
        time end_time
    }
    availability_exceptions {
        uuid id PK
        uuid staff_id FK
        timestamptz starts_at
        timestamptz ends_at
        text reason
    }
    staff_commitments {
        uuid id PK
        uuid staff_id FK
        tstzrange period
        commitment_source source_type "class, appointment, retreat"
        uuid source_id "polymorphe, sans FK"
    }
```

`staff_commitments` regroupe toutes les périodes d'occupation de l'équipe. **`source_id` n'est pas une clé étrangère** : c'est une référence polymorphe, dont la table cible dépend de `source_type`.

| `source_type` | `source_id` désigne | Période bloquée |
| --- | --- | --- |
| `class` | `class_sessions.id` | la durée du cours |
| `appointment` | `individual_appointments.id` | le rendez-vous et son temps de battement (`buffer_minutes`) |
| `retreat` | `retreat_sessions.id` | des journées entières, une ligne par membre de `retreat_staff` |

Le triplet (`source_type`, `source_id`, `staff_id`) est unique. La table est alimentée uniquement par des triggers : ne jamais y écrire directement.

## Retraites

```mermaid
erDiagram
    retreat_programs ||--o{ retreat_sessions : "a pour dates"
    retreat_programs ||--o{ retreat_activities : "inclut"
    activities ||--o{ retreat_activities : "incluse dans"
    retreat_programs ||--o{ retreat_staff : "encadré par"
    staff_profiles ||--o{ retreat_staff : "encadre"
    retreat_programs |o--o{ custom_retreat_requests : "inspire"
    customers ||--o{ custom_retreat_requests : "demande"

    retreat_programs {
        uuid id PK
        text slug UK
        text name
        int duration_days
        int price_cents
        int group_size
        jsonb program "un objet par jour"
        boolean active
    }
    retreat_sessions {
        uuid id PK
        uuid program_id FK
        date starts_on
        date ends_on
        session_status status
    }
    retreat_activities {
        uuid program_id PK, FK
        uuid activity_id PK, FK
    }
    retreat_staff {
        uuid program_id PK, FK
        uuid staff_id PK, FK
    }
    custom_retreat_requests {
        uuid id PK
        text reference UK "OR-..."
        uuid customer_id FK
        uuid program_id FK "nullable"
        date preferred_start
        date preferred_end
        int participants
        text[] category_slugs "sans FK"
        retreat_request_status status
        int proposal_cents "nullable"
        uuid idempotency_key UK "nullable"
    }
```

Un programme ne peut pas avoir deux sessions à la même date de début (`program_id`, `starts_on`). Une demande sur mesure peut partir d'un programme existant ou de zéro. `category_slugs` contient de simples slugs de catégories, que la base ne vérifie pas.

## Réglages et technique

```mermaid
erDiagram
    studio_settings {
        boolean id PK "toujours true"
        text name
        text timezone "Asia/Singapore"
        text currency "USD"
        int lead_time_minutes
        int horizon_days
        int buffer_minutes
        int slot_step_minutes
        text cancellation_policy
    }
    opening_hours {
        int weekday PK "0 = dimanche"
        time opens
        time closes
    }
    rate_limit_events {
        bigint id PK
        text bucket "clé hachée"
        timestamptz created_at
    }
```

Ces trois tables sont autonomes :

- `studio_settings` contient une seule ligne, car sa clé primaire vaut toujours `true`.
- `opening_hours` contient une ligne par jour ouvert. Un jour sans ligne est un jour de fermeture.
- `rate_limit_events` compte les écritures récentes, pour limiter les abus (`consume_quota`).

## Vues lues par l'admin

L'admin est ouvert à tous : il ne lit jamais la table `customers` directement, mais des vues qui masquent déjà ce que les visiteurs ont saisi (`M••• D•••`, `m•••@•••`). Une recherche porte donc sur les valeurs masquées et ne peut rien révéler.

| Vue | Contenu |
| --- | --- |
| `booking_overview` | Places en cours collectif et séances individuelles dans une seule liste, avec client masqué et paiement |
| `customer_overview` | Clients masqués, avec nombre de réservations, montant payé et dernière visite |
| `retreat_request_overview` | Demandes de retraite, notes des visiteurs masquées |
| `calendar_entries` | Tout ce qui occupe l'équipe : cours, séances, retraites, absences ; signale ce qui sort des horaires de travail |

Les modifications passent par des fonctions transactionnelles (`save_class_session`, `save_activity`, `save_staff`, `save_retreat`, `add_time_off`…). Elles refusent, par exemple, de retirer une qualification ou d'ajouter une absence à quelqu'un qui a encore un cours prévu.

## Règles garanties par la base

- **Capacité des cours** : le trigger `check_class_capacity` verrouille la ligne de `class_sessions` (`for update`). Les réservations simultanées de la dernière place passent donc l'une après l'autre, et la suivante échoue avec `SESSION_FULL`. `check_session_update` interdit de réduire la capacité sous le nombre de réservations.
- **Une réservation par client et par cours** : l'index unique partiel `class_bookings_one_per_customer` ignore les réservations annulées, ce qui permet de réserver à nouveau.
- **Aucun chevauchement pour l'équipe** : la contrainte d'exclusion `staff_commitments_no_overlap` couvre à la fois cours, rendez-vous et retraites. Les triggers `sync_commitment` et `sync_commitments` tiennent `staff_commitments` à jour.
- **Qualification et format** : le trigger `check_assignment` exige une ligne dans `staff_activities`, une activité `group` pour un cours et `individual` pour un rendez-vous.
- **Effets d'une annulation** :
  - annuler un cours annule ses réservations confirmées (`cancel_session_bookings`) ;
  - annuler une réservation ou un rendez-vous passe son paiement à `voided` (`void_payment`) ;
  - annuler un cours, un rendez-vous ou une session de retraite libère l'équipe (`sync_class_commitment`, `sync_appointment_commitment`, `sync_retreat_commitments`) ;
  - une annulation est définitive pour un cours (`check_session_update`), une réservation ou un rendez-vous (`check_booking_update`).
- **Pas de double envoi** : la colonne unique `idempotency_key` et un verrou dans `book_class`, `book_appointment` et `submit_retreat_request` évitent les doublons d'un même formulaire.

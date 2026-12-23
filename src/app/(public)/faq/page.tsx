import type { Metadata } from "next";
import { ProsePage } from "@/components/public/prose-page";

export const metadata: Metadata = { title: "FAQ", description: "Common questions about Oasium Wellness." };

export default function FaqPage() {
  return (
    <ProsePage
      title="Good to know"
      intro="Short answers to the questions people ask before a first visit."
      sections={[
        {
          title: "Do I pay when I book?",
          text: "No. Nothing is charged online and we never ask for card details on this website.",
        },
        {
          title: "I have never done yoga. Where should I start?",
          text: "Hatha Yoga, Guided Meditation and Mobility & Stretching welcome every level. Tell the teacher it is your first class and take all the rest you need.",
        },
        {
          title: "What should I bring?",
          text: "Comfortable clothes are enough. Mats, blankets, towels and water are provided.",
        },
        {
          title: "When should I arrive?",
          text: "Ten minutes before a class, or fifteen before a treatment, so you can settle in without hurrying.",
        },
        {
          title: "Do retreats include accommodation?",
          text: "No. Retreats are programmes organised at the studio. You are free to stay wherever you like nearby.",
        },
        {
          title: "Which time zone do you use?",
          text: "Every time shown on this website is Singapore time (UTC+8).",
        },
      ]}
    />
  );
}

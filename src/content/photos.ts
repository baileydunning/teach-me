import type { StaticImageData } from "next/image";
import arch from "@/assets/photos/arch.jpg";
import camp from "@/assets/photos/camp.jpg";
import cloudOverSpires from "@/assets/photos/cloud-over-spires.jpg";
import sandyTrail from "@/assets/photos/sandy-trail.jpg";
import slickrockScramble from "@/assets/photos/slickrock-scramble.jpg";
import spiresTrail from "@/assets/photos/spires-trail.jpg";
import type { LessonId } from "./lessons";

/** `focus` is the CSS object-position that keeps the subject in frame when the photo is cropped to a banner. */
export type Photo = { src: StaticImageData; alt: string; focus: string };

export const welcomePhoto: Photo = {
  src: spiresTrail,
  alt: "A narrow dirt trail climbs toward a skyline of red and white sandstone spires under a blue sky.",
  focus: "center 35%",
};

/** One photo from the trip for each lesson, used as its header. */
export const lessonPhotos: Record<LessonId, Photo> = {
  read: {
    src: cloudOverSpires,
    alt: "A tall, layered lenticular cloud hangs over rounded sandstone domes and thin rock spires.",
    focus: "center 78%",
  },
  needles: {
    src: arch,
    alt: "A sandstone arch opens between two massive banded rock towers against a blue sky.",
    focus: "center 45%",
  },
  route: {
    src: slickrockScramble,
    alt: "A backpacker stands on a ledge at the foot of a towering sandstone wall, with boulders and pinyon pines below.",
    focus: "center 40%",
  },
  campsite: {
    src: camp,
    alt: "A tent and a sleeping bag on a pad sit beside a sandy trail in a grassy flat below red sandstone cliffs at dusk.",
    focus: "center 62%",
  },
  desert: {
    src: sandyTrail,
    alt: "A backpacker with trekking poles walks up a sandy, rock-stepped track toward tall red sandstone formations.",
    focus: "center 45%",
  },
};

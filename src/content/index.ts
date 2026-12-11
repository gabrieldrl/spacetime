import { createCatalog } from "@/learn";
import { muons } from "./activities/muons";
import { causeAndEffect } from "./activities/cause-and-effect";
import { galileoVsLorentz } from "./activities/galileo-vs-lorentz";
import { lightClock } from "./activities/light-clock";
import { pions } from "./activities/pions";
import { readTheDiagram } from "./activities/read-the-diagram";
import { shipsPassing } from "./activities/ships-passing";
import { trainInTunnel } from "./activities/train-in-tunnel";
import { twins } from "./activities/twins";
import { twoFlashes } from "./activities/two-flashes";
import { rocketClock } from "./activities/rocket-clock";
import { sameTimeOnShip } from "./activities/same-time-on-ship";
import { shipLength } from "./activities/ship-length";
import { twoLamps } from "./activities/two-lamps";
import { whoseClock } from "./activities/whose-clock";
import { eventsAndWorldlines } from "./course/events-and-worldlines";
import { galileanTransformation } from "./course/galilean-transformation";
import { invariantInterval } from "./course/invariant-interval";
import { lengthContraction } from "./course/length-contraction";
import { lorentzTransformation } from "./course/lorentz-transformation";
import { muonDecay } from "./course/muon-decay";
import { simultaneity } from "./course/simultaneity";
import { spacetimeDiagrams } from "./course/spacetime-diagrams";
import { timeDilation } from "./course/time-dilation";
import { twoPostulates } from "./course/two-postulates";
import { velocityAddition } from "./course/velocity-addition";

/**
 * Everything in Learn. The course takes the IB HL syllabus for A.5,
 * Galilean and special relativity, point by point, in lessons; the problems
 * are exam-style questions in parts, with marks. To add an activity, write it
 * with `defineLesson` or `defineProblem` and put it under its heading here.
 */
export const CATALOG = createCatalog([
  {
    id: "course",
    title: "IB HL course",
    groups: [
      { title: "Reference frames", activities: [eventsAndWorldlines] },
      { title: "Galilean relativity", activities: [galileanTransformation] },
      { title: "The postulates of special relativity", activities: [twoPostulates] },
      { title: "Lorentz transformations", activities: [lorentzTransformation, velocityAddition] },
      { title: "The spacetime interval", activities: [invariantInterval] },
      { title: "Time dilation", activities: [timeDilation] },
      { title: "Length contraction", activities: [lengthContraction] },
      { title: "The relativity of simultaneity", activities: [simultaneity] },
      { title: "Spacetime diagrams", activities: [spacetimeDiagrams] },
      { title: "Evidence for special relativity", activities: [muonDecay] },
    ],
  },
  {
    id: "problems",
    title: "More problems",
    groups: [
      { title: "Galilean and Lorentz transformations", activities: [galileoVsLorentz, shipsPassing] },
      { title: "The spacetime interval", activities: [causeAndEffect, twoFlashes] },
      { title: "Time dilation and length contraction", activities: [lightClock, rocketClock, trainInTunnel] },
      { title: "Spacetime diagrams", activities: [readTheDiagram] },
      { title: "Evidence for special relativity", activities: [muons, pions] },
      { title: "Extension", activities: [twins] },
      { title: "Quick problems", activities: [twoLamps, sameTimeOnShip, whoseClock, shipLength] },
    ],
  },
]);

import type { PrototypeModule } from "../types";
import { m01 } from "./m01";
import { m02 } from "./m02";
import { m03 } from "./m03";
import { m04 } from "./m04";
import { m05 } from "./m05";
import { m06 } from "./m06";
import { m07 } from "./m07";
import { m08 } from "./m08";
import { m09 } from "./m09";
import { m10 } from "./m10";
import { m11 } from "./m11";
import { m12 } from "./m12";
import { m13 } from "./m13";
import { m14 } from "./m14";
import { m15 } from "./m15";
import { m16 } from "./m16";
import { m17 } from "./m17";
import { m18 } from "./m18";
import { m19 } from "./m19";
import { m20 } from "./m20";
import { m21 } from "./m21";
import { m22 } from "./m22";
import { m23 } from "./m23";
import { m24 } from "./m24";
import { m25 } from "./m25";
import { m26 } from "./m26";
import { m27 } from "./m27";
import { m28 } from "./m28";
import { m29 } from "./m29";
import { m30 } from "./m30";
import { m31 } from "./m31";
import { m32 } from "./m32";
import { m33 } from "./m33";
import { m34 } from "./m34";
import { m35 } from "./m35";
import { m36 } from "./m36";
import { m37 } from "./m37";

export const prototypeModules: readonly PrototypeModule[] = [
  m01,
  m02,
  m03,
  m04,
  m05,
  m06,
  m07,
  m08,
  m09,
  m10,
  m11,
  m12,
  m13,
  m14,
  m15,
  m16,
  m17,
  m18,
  m19,
  m20,
  m21,
  m22,
  m23,
  m24,
  m25,
  m26,
  m27,
  m28,
  m29,
  m30,
  m31,
  m32,
  m33,
  m34,
  m35,
  m36,
  m37,
];

export function getPrototypeModule(moduleId: string) {
  return prototypeModules.find(
    (module) => module.id.toLowerCase() === moduleId.toLowerCase(),
  );
}

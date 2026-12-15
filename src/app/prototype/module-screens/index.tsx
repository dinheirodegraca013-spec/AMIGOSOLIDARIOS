import type { ComponentType } from "react";
import type { PrototypeModule } from "@/lib/prototype/types";
import { M01PrototypeScreen } from "./m01";
import { M02PrototypeScreen } from "./m02";
import { M03PrototypeScreen } from "./m03";
import { M04PrototypeScreen } from "./m04";
import { M06PrototypeScreen } from "./m06";
import { M07PrototypeScreen } from "./m07";
import { M08PrototypeScreen } from "./m08";
import { M09PrototypeScreen } from "./m09";
import { M10PrototypeScreen } from "./m10";
import { M11PrototypeScreen } from "./m11";
import { M12PrototypeScreen } from "./m12";
import { M13PrototypeScreen } from "./m13";
import { M14PrototypeScreen } from "./m14";
import { M15PrototypeScreen } from "./m15";
import { M16PrototypeScreen } from "./m16";
import { M17PrototypeScreen } from "./m17";
import { M18PrototypeScreen } from "./m18";
import { M19PrototypeScreen } from "./m19";
import { M20PrototypeScreen } from "./m20";
import { M21PrototypeScreen } from "./m21";
import { M22PrototypeScreen } from "./m22";
import { M23PrototypeScreen } from "./m23";
import { M24PrototypeScreen } from "./m24";
import { M25PrototypeScreen } from "./m25";
import { M26PrototypeScreen } from "./m26";
import { M27PrototypeScreen } from "./m27";
import { M28PrototypeScreen } from "./m28";
import { M29PrototypeScreen } from "./m29";
import { M30PrototypeScreen } from "./m30";
import { M31PrototypeScreen } from "./m31";
import { M32PrototypeScreen } from "./m32";
import { M33PrototypeScreen } from "./m33";
import { M34PrototypeScreen } from "./m34";
import { M35PrototypeScreen } from "./m35";
import { M36PrototypeScreen } from "./m36";
import { M37PrototypeScreen } from "./m37";

export type PrototypeScreenProps = { module: PrototypeModule };
export type PrototypeScreenComponent = ComponentType<PrototypeScreenProps>;

export const prototypeScreenByModule: Partial<
  Record<string, PrototypeScreenComponent>
> = {
  M01: M01PrototypeScreen,
  M02: M02PrototypeScreen,
  M03: M03PrototypeScreen,
  M04: M04PrototypeScreen,
  M06: M06PrototypeScreen,
  M07: M07PrototypeScreen,
  M08: M08PrototypeScreen,
  M09: M09PrototypeScreen,
  M10: M10PrototypeScreen,
  M11: M11PrototypeScreen,
  M12: M12PrototypeScreen,
  M13: M13PrototypeScreen,
  M14: M14PrototypeScreen,
  M15: M15PrototypeScreen,
  M16: M16PrototypeScreen,
  M17: M17PrototypeScreen,
  M18: M18PrototypeScreen,
  M19: M19PrototypeScreen,
  M20: M20PrototypeScreen,
  M21: M21PrototypeScreen,
  M22: M22PrototypeScreen,
  M23: M23PrototypeScreen,
  M24: M24PrototypeScreen,
  M25: M25PrototypeScreen,
  M26: M26PrototypeScreen,
  M27: M27PrototypeScreen,
  M28: M28PrototypeScreen,
  M29: M29PrototypeScreen,
  M30: M30PrototypeScreen,
  M31: M31PrototypeScreen,
  M32: M32PrototypeScreen,
  M33: M33PrototypeScreen,
  M34: M34PrototypeScreen,
  M35: M35PrototypeScreen,
  M36: M36PrototypeScreen,
  M37: M37PrototypeScreen,
};

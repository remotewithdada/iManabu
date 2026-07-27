import type { IsoDateTimeString } from "./common";

/** Supported serialized setting value types. */
export type SettingValueType = "string" | "integer" | "boolean" | "date" | "json";

/** Deployment environment for a setting. */
export type SettingEnvironment = "development" | "staging" | "production";

/** Non-secret typed platform configuration entry. */
export interface Settings {
  settingKey: string;
  value: string;
  valueType: SettingValueType;
  environment: SettingEnvironment;
  description: string;
  isPublic: boolean;
  updatedAt: IsoDateTimeString;
  updatedBy: string;
  version: number;
}


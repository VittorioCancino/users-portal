"use server";

import {
  registerWithInvitation,
  type RegistrationInvitationCreator,
  validateRegistrationCode,
  type RegistrationLaboratory,
  type RegisteredUser,
} from "@/lib/resource-server/public-registration";
import { ResourceServerRequestError } from "@/lib/resource-server/me";

export type VerifyCodeState = {
  code?: string;
  creator?: RegistrationInvitationCreator | null;
  error?: string;
  laboratory?: RegistrationLaboratory | null;
  valid?: boolean;
};

export type CompleteRegistrationState = {
  code?: string;
  error?: string;
  registered?: boolean;
  user?: RegisteredUser;
};

function readFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function normalizeCode(value: string): string {
  return value.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function hasAllowedEmailDomain(value: string): boolean {
  return /@(?:alumnos\.uai\.cl|uai\.cl|edu\.uai\.cl)$/.test(value);
}

function hasFullName(value: string): boolean {
  return value.split(/\s+/).filter(Boolean).length >= 2;
}

function hasStrongPassword(value: string): boolean {
  return value.length >= 8 && /\d/.test(value) && /[^A-Za-z0-9\s]/.test(value);
}

function getResourceErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ResourceServerRequestError) {
    if (error.status === 401 || error.status === 403) {
      return "Registration code verification is not available right now. Please contact an administrator.";
    }

    return error.message;
  }

  return fallback;
}

export async function verifyRegistrationCode(
  _previousState: VerifyCodeState,
  formData: FormData,
): Promise<VerifyCodeState> {
  const code = normalizeCode(readFormString(formData, "code"));

  if (code.length !== 8) {
    return { code, error: "Enter the 8-character registration code." };
  }

  try {
    const response = await validateRegistrationCode(code);

    if (!response.valid) {
      return { code, error: "This registration code is not valid." };
    }

    return {
      code,
      creator: response.creator,
      laboratory: response.laboratory,
      valid: true,
    };
  } catch (error) {
    console.error("Unable to verify registration code", error);
    return {
      code,
      error: getResourceErrorMessage(
        error,
        "Unable to verify this code right now. Please try again later.",
      ),
    };
  }
}

export async function completeRegistration(
  _previousState: CompleteRegistrationState,
  formData: FormData,
): Promise<CompleteRegistrationState> {
  const code = normalizeCode(readFormString(formData, "code"));
  const name = readFormString(formData, "name").replace(/\s+/g, " ");
  const email = readFormString(formData, "email").toLowerCase();
  const password = readFormString(formData, "password");
  const privacyAcknowledged = formData.get("privacyAcknowledged") === "on";

  if (code.length !== 8) {
    return { code, error: "Registration code is missing." };
  }

  if (!name) {
    return { code, error: "Enter your full name." };
  }

  if (!hasFullName(name)) {
    return { code, error: "Enter your full name, including names and surnames." };
  }

  if (!isEmail(email)) {
    return { code, error: "Enter a valid email address." };
  }

  if (!hasAllowedEmailDomain(email)) {
    return {
      code,
      error: "Use your UAI email: @alumnos.uai.cl, @uai.cl, or @edu.uai.cl.",
    };
  }

  if (!hasStrongPassword(password)) {
    return {
      code,
      error: "Password must be at least 8 characters and include a number and a special symbol.",
    };
  }

  if (!privacyAcknowledged) {
    return {
      code,
      error: "Confirm that you understand this is an internal development environment and that you must use a unique password.",
    };
  }

  try {
    const response = await registerWithInvitation({ code, email, name, password });

    return {
      code,
      registered: response.registered,
      user: response.user,
    };
  } catch (error) {
    console.error("Unable to complete registration", error);
    return {
      code,
      error: getResourceErrorMessage(
        error,
        "Unable to complete registration right now. Please try again later.",
      ),
    };
  }
}

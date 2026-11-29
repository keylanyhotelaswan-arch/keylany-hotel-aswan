import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { PricingValidationError } from "@/features/pricing/calculator";
import { AuthError } from "@/lib/auth";

export function jsonOk<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ ok: true, data }, { status });
}

export function jsonError(err: unknown, fallbackStatus = 400): NextResponse {
  if (err instanceof AuthError) {
    return NextResponse.json(
      { ok: false, error: err.message },
      { status: err.status }
    );
  }
  if (err instanceof PricingValidationError) {
    return NextResponse.json(
      { ok: false, error: err.message },
      { status: 400 }
    );
  }
  if (err instanceof ZodError) {
    const first = err.errors[0];
    return NextResponse.json(
      {
        ok: false,
        error: first ? `${first.path.join(".")}: ${first.message}` : "Validation failed",
        issues: err.errors,
      },
      { status: 400 }
    );
  }
  const message =
    err instanceof Error ? err.message : "An unexpected server error occurred";
  return NextResponse.json(
    { ok: false, error: message },
    { status: fallbackStatus }
  );
}

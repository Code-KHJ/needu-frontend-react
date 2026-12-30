import {
  staging,
  stagingClosed,
  previewEnabled,
  assertPreviewReadOnly,
} from "./staging";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { demo, demoEnabled } from "./demo";
import type { CommandResult } from "./types";
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined,
  key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const configured = Boolean(url && key && !stagingClosed);
export const client: SupabaseClient | null = configured
  ? createClient(url!, key!, {
      auth: {
        flowType: "pkce",
        detectSessionInUrl: false,
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;
export function errorMessage(error: unknown) {
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === "object" && error && "message" in error
        ? String(error.message)
        : "";
  if (/[가-힣]/.test(raw)) return raw;
  if (/duplicate|unique/i.test(raw))
    return "이미 사용 중인 정보입니다. 다른 값을 입력해 주세요.";
  if (/Invalid login/i.test(raw)) return "이메일과 비밀번호를 확인해 주세요.";
  if (/Email not confirmed/i.test(raw))
    return "이메일 인증을 먼저 완료해 주세요.";
  if (/fetch|network|timeout/i.test(raw))
    return "연결이 원활하지 않습니다. 입력 내용은 유지되니 다시 시도해 주세요.";
  return "요청을 완료하지 못했습니다. 잠시 후 다시 시도해 주세요.";
}
function connected() {
  assertPreviewReadOnly();
  if (!client)
    throw new Error(
      "서비스 연결 설정을 준비 중입니다. 잠시 후 다시 방문해 주세요.",
    );
  return client;
}
const requestKeys = new Map<string, string>();
export const api = {
  async read<T>(
    resource: string,
    params: Record<string, unknown> = {},
    signal?: AbortSignal,
  ): Promise<T> {
    if (previewEnabled) {
      const { readPreview } = await import("./preview-data");
      return structuredClone(readPreview(resource, params)) as T;
    }
    if (demoEnabled) return (await demo.read(resource, params)) as T;
    let query = connected().rpc("read", {
      p_resource: resource,
      p_params: params,
    });
    if (signal) query = query.abortSignal(signal);
    const { data, error } = await query;
    if (error) throw error;
    return data as T;
  },
  async command(
    action: string,
    data: Record<string, unknown> = {},
  ): Promise<CommandResult> {
    assertPreviewReadOnly();
    if (demoEnabled) return demo.command(action, data);
    if (action.startsWith("save_")) {
      const key = action + JSON.stringify(data);
      if (!requestKeys.has(key)) {
        if (requestKeys.size >= 50)
          requestKeys.delete(requestKeys.keys().next().value!);
        requestKeys.set(key, crypto.randomUUID());
      }
      data = { ...data, _request_id: requestKeys.get(key) };
    }
    const { data: result, error } = await connected().rpc("command", {
      p_action: action,
      p_data: data,
    });
    if (error) throw error;
    return result as CommandResult;
  },
  async login(email: string, password: string, captcha?: string) {
    assertPreviewReadOnly();
    if (demoEnabled) return demo.login(email);
    const { error } = await connected().auth.signInWithPassword({
      email,
      password,
      options: captcha ? { captchaToken: captcha } : undefined,
    });
    if (error) throw error;
  },
  async logout() {
    assertPreviewReadOnly();
    if (demoEnabled) return demo.logout();
    const { error } = await connected().auth.signOut();
    if (error) throw error;
  },
  async signup(email: string, password: string, captcha?: string) {
    if (staging)
      throw new Error(
        "테스트 환경에서는 가입·외부 인증·메일 발송을 제공하지 않습니다.",
      );
    assertPreviewReadOnly();
    if (demoEnabled) return;
    const { error } = await connected().auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: location.origin + "/auth/callback",
        ...(captcha ? { captchaToken: captcha } : {}),
      },
    });
    if (error) throw error;
  },
  async oauth(provider: "google" | "kakao") {
    if (staging)
      throw new Error(
        "테스트 환경에서는 가입·외부 인증·메일 발송을 제공하지 않습니다.",
      );
    assertPreviewReadOnly();
    if (demoEnabled) return demo.login("member@example.invalid");
    const { error } = await connected().auth.signInWithOAuth({
      provider,
      options: { redirectTo: location.origin + "/auth/callback" },
    });
    if (error) throw error;
  },
  async reset(email: string, captcha?: string) {
    if (staging)
      throw new Error(
        "테스트 환경에서는 가입·외부 인증·메일 발송을 제공하지 않습니다.",
      );
    assertPreviewReadOnly();
    if (demoEnabled) return;
    const { error } = await connected().auth.resetPasswordForEmail(email, {
      redirectTo: location.origin + "/auth/recovery",
      ...(captcha ? { captchaToken: captcha } : {}),
    });
    if (error) throw error;
  },
  async password(password: string) {
    assertPreviewReadOnly();
    if (demoEnabled) return;
    const { error } = await connected().auth.updateUser({ password });
    if (error) throw error;
  },
  async phone(phone: string) {
    assertPreviewReadOnly();
    if (demoEnabled)
      throw new Error("합성 환경에서는 SMS를 발송하지 않습니다.");
    const { error } = await connected().auth.updateUser({ phone });
    if (error) throw error;
  },
  async verifyPhone(phone: string, token: string) {
    assertPreviewReadOnly();
    if (demoEnabled)
      throw new Error("합성 환경에서는 전화 인증을 완료 처리하지 않습니다.");
    const { error } = await connected().auth.verifyOtp({
      phone,
      token,
      type: "phone_change",
    });
    if (error) throw error;
  },
  async upload(file: File, bucket: "avatars" | "community") {
    assertPreviewReadOnly();
    if (demoEnabled)
      throw new Error("합성 환경에서는 파일을 저장하지 않습니다.");
    const form = new FormData();
    form.set("file", file);
    form.set("bucket", bucket);
    const { data, error } = await connected().functions.invoke("files", {
      body: form,
    });
    if (error) throw error;
    return data as { path: string; bucket: string };
  },
  async asset(path: string, bucket: "avatars" | "community") {
    assertPreviewReadOnly();
    if (demoEnabled) return "";
    const { data, error } = await connected()
      .storage.from(bucket)
      .createSignedUrl(path, 300);
    if (error) throw error;
    return data.signedUrl;
  },
  async subscription(body: Record<string, string>) {
    assertPreviewReadOnly();
    if (demoEnabled)
      return { message: "합성 환경입니다. 메일을 발송하지 않았습니다." };
    const { data, error } = await connected().functions.invoke("subscription", {
      body,
    });
    if (error) throw error;
    return data as { message?: string };
  },
};

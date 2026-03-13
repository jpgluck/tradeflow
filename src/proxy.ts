export { auth as proxy } from "@/lib/auth";

export const config = {
  matcher: ["/(dashboard)/:path*", "/dashboard/:path*", "/leads/:path*", "/settings/:path*"],
};

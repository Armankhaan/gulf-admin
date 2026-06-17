import { Button, Card, CardBody, Input } from "@heroui/react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import React, { useState } from "react";

export default function Login() {
  const nav = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      await login(email, password);
      nav("/", { replace: true });
    } catch (e2) {
      setErr(e2?.response?.data?.message || "Authentication rejected");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Accents */}
      <div className="absolute top-[-15%] left-[-15%] w-[420px] h-[420px] bg-primary/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-15%] right-[-15%] w-[420px] h-[420px] bg-indigo-500/10 rounded-full blur-[120px]" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/30 to-background/60 pointer-events-none" />

      <Card
        className="w-full max-w-[420px] border border-divider/60 bg-content1/70 backdrop-blur-xl shadow-2xl shadow-black/20"
        shadow="none"
      >
        <CardBody className="p-8 sm:p-10">
          <form onSubmit={onSubmit} className="space-y-7">
            <div className="text-center">
              <div className="w-12 h-12 rounded-2xl mx-auto mb-5 flex items-center justify-center bg-gradient-to-br from-primary to-indigo-500 shadow-lg shadow-primary/20 ring-1 ring-white/10">
                <span className="text-white font-black text-2xl">G</span>
              </div>

              <h1 className="text-2xl font-black tracking-tight uppercase text-foreground">
                Gulf Admin
              </h1>
              <p className="text-[11px] font-bold text-foreground/70 mt-2 uppercase tracking-[0.22em]">
                Digital Infrastructure Access
              </p>
            </div>

            <div className="space-y-4">
              <Input
                label="Corporate Email"
                placeholder="Enter your corporate email"
                type="email"
                variant="flat"
                radius="lg"
                value={email}
                onValueChange={setEmail}
                isInvalid={!!err}
                classNames={{
                  base: "font-semibold",
                  label: "text-foreground font-black tracking-wide uppercase text-[10px]",
                  inputWrapper:
                    "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                  input: "text-foreground placeholder:text-foreground/40 font-bold",
                }}
              />

              <Input
                label="Secure Password"
                placeholder="••••••••"
                type="password"
                variant="flat"
                radius="lg"
                value={password}
                onValueChange={setPassword}
                isInvalid={!!err}
                classNames={{
                  base: "font-semibold",
                  label: "text-foreground font-black tracking-wide uppercase text-[10px]",
                  inputWrapper:
                    "bg-content2/50 border border-divider hover:border-primary/50 focus-within:!border-primary transition-colors h-12",
                  input: "text-foreground placeholder:text-foreground/40 font-bold",
                }}
              />
            </div>

            {err && (
              <div className="text-[11px] font-bold text-red-600 bg-red-50 border border-red-200 px-4 py-3 rounded-xl text-center shadow-sm">
                <div className="uppercase tracking-[0.22em] font-black text-[10px] text-red-700 mb-1">
                  Access denied
                </div>
                <div>{err}</div>
              </div>
            )}

            <Button
              type="submit"
              color="primary"
              isLoading={loading}
              size="lg"
              className="w-full h-12 font-black uppercase tracking-[0.25em] shadow-xl shadow-primary/30"
            >
              Authorize Session
            </Button>

            <div className="pt-1 text-center">
              <span className="text-[11px] text-foreground/60 font-bold uppercase tracking-wider">
                Internal Security Protocol Active
              </span>
            </div>
          </form>
        </CardBody>
      </Card>

      <p className="absolute bottom-6 text-[10px] font-black text-foreground/60 uppercase tracking-[0.4em]">
        © 2026 Gulf Alpha Systems • Internal Use Only
      </p>
    </div>
  );
}

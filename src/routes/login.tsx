import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Loader2, Phone, Mail, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { useAuth } from "@/store/auth";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — AgriStore" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const login = useAuth((s) => s.login);
  const register = useAuth((s) => s.register);
  const sendOtp = useAuth((s) => s.sendOtp);
  const loginWithOtp = useAuth((s) => s.loginWithOtp);

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Registration state
  const [regFullName, setRegFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRole, setRegRole] = useState<"CUSTOMER" | "DELIVERY">("CUSTOMER");

  const [loading, setLoading] = useState(false);

  const goHome = () => navigate({ to: "/" });

  const handleSendOtp = async () => {
    const normalized = phone.replace(/\D/g, "").slice(-10);
    if (normalized.length !== 10) {
      toast.error("Enter a valid 10-digit mobile number");
      return;
    }
    setLoading(true);
    try {
      await sendOtp(normalized);
      setOtpSent(true);
      toast.success("OTP sent — check server console in dev mode");
    } catch (e) {
      toast.error(String(e));
    } finally {
      setLoading(false);
    }
  };

  const handleOtpLogin = async () => {
    if (otp.length !== 6) return;
    setLoading(true);
    try {
      await loginWithOtp(phone, otp);
      toast.success("Signed in");
      goHome();
    } catch (e) {
      toast.error(String(e));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    if (!email || !password) {
      toast.error("Please enter email and password");
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Signed in");
      goHome();
    } catch (e) {
      toast.error(String(e));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!regFullName || !regEmail || !regPhone || !regPassword) {
      toast.error("Please fill in all fields");
      return;
    }
    if (regPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    const normalizedPhone = regPhone.replace(/\D/g, "").slice(-10);
    if (normalizedPhone.length !== 10) {
      toast.error("Please enter a valid 10-digit phone number");
      return;
    }
    setLoading(true);
    try {
      await register({
        email: regEmail,
        fullName: regFullName,
        phone: normalizedPhone,
        password: regPassword,
        role: regRole,
      });
      toast.success("Account created and signed in successfully");
      goHome();
    } catch (e) {
      toast.error(String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-12">
      <Card className="w-full max-w-md p-8">
        <h1 className="font-display text-2xl font-semibold">Welcome to AgriStore</h1>
        <p className="mt-1 text-sm text-muted-foreground">Sign in or register for a new account</p>

        <Tabs defaultValue="otp" className="mt-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="otp"><Phone className="mr-1.5 size-3.5" /> OTP</TabsTrigger>
            <TabsTrigger value="email"><Mail className="mr-1.5 size-3.5" /> Email</TabsTrigger>
            <TabsTrigger value="register"><UserPlus className="mr-1.5 size-3.5" /> Register</TabsTrigger>
          </TabsList>

          <TabsContent value="otp" className="mt-4 space-y-4">
            <div>
              <Label>Mobile number</Label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                disabled={otpSent}
              />
            </div>
            {!otpSent ? (
              <Button className="w-full" onClick={handleSendOtp} disabled={loading}>
                {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
                Send OTP
              </Button>
            ) : (
              <>
                <div>
                  <Label>Enter OTP</Label>
                  <InputOTP maxLength={6} value={otp} onChange={setOtp} className="mt-2">
                    <InputOTPGroup>
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <InputOTPSlot key={i} index={i} />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                <Button className="w-full" onClick={handleOtpLogin} disabled={loading || otp.length !== 6}>
                  {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
                  Verify & sign in
                </Button>
                <Button variant="ghost" size="sm" className="w-full" onClick={() => { setOtpSent(false); setOtp(""); }}>
                  Change number
                </Button>
              </>
            )}
          </TabsContent>

          <TabsContent value="email" className="mt-4 space-y-4">
            <div>
              <Label>Email</Label>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="example@domain.com" />
            </div>
            <div>
              <Label>Password</Label>
              <Input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="••••••••" />
            </div>
            <Button className="w-full" onClick={handleEmailLogin} disabled={loading}>
              {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
              Sign in
            </Button>
          </TabsContent>

          <TabsContent value="register" className="mt-4 space-y-4">
            <div>
              <Label>Full Name</Label>
              <Input value={regFullName} onChange={(e) => setRegFullName(e.target.value)} placeholder="John Doe" />
            </div>
            <div>
              <Label>Email</Label>
              <Input value={regEmail} onChange={(e) => setRegEmail(e.target.value)} type="email" placeholder="john@example.com" />
            </div>
            <div>
              <Label>Phone Number</Label>
              <Input value={regPhone} onChange={(e) => setRegPhone(e.target.value)} placeholder="9876543210" />
            </div>
            <div>
              <Label>Password (min 8 characters)</Label>
              <Input value={regPassword} onChange={(e) => setRegPassword(e.target.value)} type="password" placeholder="••••••••" />
            </div>
            <div>
              <Label className="mb-2 block">Account Type</Label>
              <RadioGroup value={regRole} onValueChange={(v) => setRegRole(v as "CUSTOMER" | "DELIVERY")} className="flex gap-4">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="CUSTOMER" id="role-customer" />
                  <Label htmlFor="role-customer" className="cursor-pointer font-normal">Customer</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="DELIVERY" id="role-delivery" />
                  <Label htmlFor="role-delivery" className="cursor-pointer font-normal">Delivery Boy</Label>
                </div>
              </RadioGroup>
            </div>
            <Button className="w-full" onClick={handleRegister} disabled={loading}>
              {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
              Register & Sign in
            </Button>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}

"use client"

import { useState, useContext, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { Mountain, ChevronLeft, ChevronRight, Check, Eye, EyeOff, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { AuthContext } from "@/context/AuthContext"
import { AnimatedSidePanel } from "@/components/auth/animated-side-panel"
import { motion, AnimatePresence } from "framer-motion"

const steps = ["Account", "Preferences", "Confirmation"]

const categories = [
  { id: "religious", label: "Religious Sites", icon: "om" },
  { id: "nature", label: "Nature & Wildlife", icon: "tree" },
  { id: "adventure", label: "Adventure Sports", icon: "mountain" },
  { id: "cultural", label: "Cultural Heritage", icon: "landmark" },
  { id: "urban", label: "Urban Exploration", icon: "building" },
]

const countries = [
  "Australia", "Canada", "China", "France", "Germany", "India", "Italy",
  "Japan", "Nepal", "South Korea", "United Kingdom", "United States",
]

export default function RegisterPage() {
  const [step, setStep] = useState(0)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState<string>("")
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const auth = useContext(AuthContext)

  // Form state
  const [form, setForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    fullName: "",
    country: "",
    phone: "",
    emergencyName: "",
    emergencyPhone: "",
    selectedCategories: [] as string[],
    budget: "Mid-range",
    fitness: "Medium",
    travelStyle: "Solo",
    duration: "1 week",
  })

  const updateForm = (key: string, value: string | string[]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const toggleCategory = (id: string) => {
    setForm((prev) => ({
      ...prev,
      selectedCategories: prev.selectedCategories.includes(id)
        ? prev.selectedCategories.filter((c) => c !== id)
        : [...prev.selectedCategories, id],
    }))
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Image must be less than 5MB")
        return
      }
      setAvatarFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const getPasswordStrength = () => {
    const { password } = form
    if (password.length === 0) return { label: "", color: "" }
    if (password.length < 6) return { label: "Weak", color: "bg-destructive" }
    if (password.length < 10) return { label: "Medium", color: "bg-accent" }
    return { label: "Strong", color: "bg-green-500" }
  }

  const strength = getPasswordStrength()

  const handleRegister = async () => {
    if (!form.fullName || !form.email || !form.password) {
      setError("Please fill in all required fields")
      return
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters")
      return
    }

    setLoading(true)
    setError("")

    try {
      await auth?.register({
        name: form.fullName,
        email: form.email,
        password: form.password,
        country: form.country,
        phone: form.phone,
        emergencyContact: form.emergencyName && form.emergencyPhone ? {
          name: form.emergencyName,
          phone: form.emergencyPhone
        } : undefined,
        preferences: {
          categories: form.selectedCategories,
          budget: form.budget,
          fitness: form.fitness,
          travelStyle: form.travelStyle,
          duration: form.duration
        }
      })
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Registration failed')
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Animated left panel */}
      <AnimatedSidePanel />

      {/* Right panel */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-lg"
        >
          {/* Mobile logo */}
          <div className="mb-8 lg:hidden">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                <Mountain className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold font-serif text-foreground">Yatra</span>
            </Link>
          </div>

          {/* Progress */}
          <div className="mb-10 flex items-center justify-center gap-2">
            {steps.map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors",
                    i < step
                      ? "bg-primary text-primary-foreground"
                      : i === step
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                  )}
                >
                  {i < step ? <Check className="h-4 w-4" /> : i + 1}
                </div>
                <span
                  className={cn(
                    "hidden text-xs font-medium sm:inline",
                    i === step ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {s}
                </span>
                {i < steps.length - 1 && <div className="h-px w-8 bg-border sm:w-12" />}
              </div>
            ))}
          </div>

          {/* Step 1: Account */}
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-foreground">Create your account</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <Link href="/login" className="text-primary font-medium hover:underline">
                    Login
                  </Link>
                </p>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <Label htmlFor="fullName" className="text-foreground">Full Name</Label>
                  <Input
                    id="fullName"
                    placeholder="John Doe"
                    value={form.fullName}
                    onChange={(e) => updateForm("fullName", e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="email" className="text-foreground">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={form.email}
                    onChange={(e) => updateForm("email", e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="password" className="text-foreground">Password</Label>
                  <div className="relative mt-1">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a strong password"
                      value={form.password}
                      onChange={(e) => updateForm("password", e.target.value)}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {form.password.length > 0 && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
                        <div
                          className={cn("h-full rounded-full transition-all", strength.color)}
                          style={{
                            width:
                              strength.label === "Weak"
                                ? "33%"
                                : strength.label === "Medium"
                                  ? "66%"
                                  : "100%",
                          }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">{strength.label}</span>
                    </div>
                  )}
                </div>
                <div>
                  <Label htmlFor="confirmPassword" className="text-foreground">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm your password"
                    value={form.confirmPassword}
                    onChange={(e) => updateForm("confirmPassword", e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="country" className="text-foreground">Country</Label>
                  <Select value={form.country} onValueChange={(v) => updateForm("country", v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select your country" />
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="phone" className="text-foreground">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    value={form.phone}
                    onChange={(e) => updateForm("phone", e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="emergencyName" className="text-foreground">Emergency Contact</Label>
                    <Input
                      id="emergencyName"
                      placeholder="Contact name"
                      value={form.emergencyName}
                      onChange={(e) => updateForm("emergencyName", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="emergencyPhone" className="text-foreground">Emergency Phone</Label>
                    <Input
                      id="emergencyPhone"
                      type="tel"
                      placeholder="Phone number"
                      value={form.emergencyPhone}
                      onChange={(e) => updateForm("emergencyPhone", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
                {/* Profile picture upload */}
                <div>
                  <Label className="text-foreground">Profile Picture (Optional)</Label>
                  <div className="mt-1 flex items-center gap-4">
                    <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-muted overflow-hidden">
                      {avatarPreview ? (
                        <Image
                          src={avatarPreview}
                          alt="Avatar preview"
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <Upload className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarChange}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-foreground border-border bg-transparent"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {avatarPreview ? "Change Photo" : "Upload Photo"}
                      </Button>
                      {avatarPreview && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="ml-2 text-destructive"
                          onClick={() => {
                            setAvatarPreview("")
                            setAvatarFile(null)
                            if (fileInputRef.current) fileInputRef.current.value = ""
                          }}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Preferences */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-bold text-foreground">Travel Preferences</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Help us personalize your experience
                </p>
              </div>

              {/* Categories */}
              <div>
                <Label className="text-foreground font-medium">Interests (select multiple)</Label>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      className={cn(
                        "flex flex-col items-center gap-2 rounded-lg border-2 p-4 text-center transition-all",
                        form.selectedCategories.includes(cat.id)
                          ? "border-primary bg-primary/5 text-foreground"
                          : "border-border text-muted-foreground hover:border-primary/40"
                      )}
                    >
                      <span className="text-sm font-medium">{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Budget */}
              <div>
                <Label className="text-foreground font-medium">Budget Level</Label>
                <RadioGroup
                  value={form.budget}
                  onValueChange={(v) => updateForm("budget", v)}
                  className="mt-3 flex gap-3"
                >
                  {["Budget", "Mid-range", "Luxury"].map((b) => (
                    <Label
                      key={b}
                      className={cn(
                        "flex flex-1 cursor-pointer items-center justify-center rounded-lg border-2 p-3 text-sm font-medium transition-all",
                        form.budget === b
                          ? "border-primary bg-primary/5 text-foreground"
                          : "border-border text-muted-foreground"
                      )}
                    >
                      <RadioGroupItem value={b} className="sr-only" />
                      {b}
                    </Label>
                  ))}
                </RadioGroup>
              </div>

              {/* Fitness */}
              <div>
                <Label className="text-foreground font-medium">Fitness Level</Label>
                <RadioGroup
                  value={form.fitness}
                  onValueChange={(v) => updateForm("fitness", v)}
                  className="mt-3 flex gap-3"
                >
                  {[
                    { value: "Low", desc: "Light walks" },
                    { value: "Medium", desc: "Day hikes" },
                    { value: "High", desc: "Multi-day treks" },
                  ].map((f) => (
                    <Label
                      key={f.value}
                      className={cn(
                        "flex flex-1 cursor-pointer flex-col items-center rounded-lg border-2 p-3 text-center transition-all",
                        form.fitness === f.value
                          ? "border-primary bg-primary/5"
                          : "border-border"
                      )}
                    >
                      <RadioGroupItem value={f.value} className="sr-only" />
                      <span className="text-sm font-medium text-foreground">{f.value}</span>
                      <span className="text-xs text-muted-foreground">{f.desc}</span>
                    </Label>
                  ))}
                </RadioGroup>
              </div>

              {/* Travel Style */}
              <div>
                <Label className="text-foreground font-medium">Travel Style</Label>
                <RadioGroup
                  value={form.travelStyle}
                  onValueChange={(v) => updateForm("travelStyle", v)}
                  className="mt-3 flex gap-3"
                >
                  {["Solo", "Group", "Family"].map((s) => (
                    <Label
                      key={s}
                      className={cn(
                        "flex flex-1 cursor-pointer items-center justify-center rounded-lg border-2 p-3 text-sm font-medium transition-all",
                        form.travelStyle === s
                          ? "border-primary bg-primary/5 text-foreground"
                          : "border-border text-muted-foreground"
                      )}
                    >
                      <RadioGroupItem value={s} className="sr-only" />
                      {s}
                    </Label>
                  ))}
                </RadioGroup>
              </div>

              {/* Duration */}
              <div>
                <Label htmlFor="duration" className="text-foreground font-medium">Duration of Stay</Label>
                <Select
                  value={form.duration}
                  onValueChange={(v) => updateForm("duration", v)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["1-3 days", "1 week", "2 weeks", "1 month+"].map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Step 3: Confirmation */}
          {step === 2 && (
            <div className="space-y-6 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                <Check className="h-10 w-10 text-primary" />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-bold text-foreground">
                  {"You're all set!"}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {"Let's explore Nepal together"}
                </p>
              </div>

              {error && (
                <div className="mx-auto max-w-sm p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <div className="mx-auto max-w-sm rounded-xl border border-border bg-card p-6 text-left">
                <h3 className="text-sm font-semibold text-foreground">Your Preferences</h3>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Budget</dt>
                    <dd className="font-medium text-foreground">{form.budget}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Fitness</dt>
                    <dd className="font-medium text-foreground">{form.fitness}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Style</dt>
                    <dd className="font-medium text-foreground">{form.travelStyle}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Duration</dt>
                    <dd className="font-medium text-foreground">{form.duration}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Interests</dt>
                    <dd className="font-medium text-foreground text-right">
                      {form.selectedCategories.length > 0
                        ? categories
                            .filter((c) => form.selectedCategories.includes(c.id))
                            .map((c) => c.label)
                            .join(", ")
                        : "None selected"}
                    </dd>
                  </div>
                </dl>
              </div>
              <Button
                size="lg"
                onClick={handleRegister}
                disabled={loading}
                className="bg-primary text-primary-foreground hover:bg-primary/90 px-10 mt-4"
              >
                {loading ? 'Creating Account...' : 'Complete Registration'}
              </Button>
            </div>
          )}

          {/* Navigation */}
          {step < 2 && (
            <div className="mt-8 flex items-center justify-between">
              <Button
                variant="ghost"
                onClick={() => setStep(Math.max(0, step - 1))}
                disabled={step === 0}
                className="text-muted-foreground"
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Back
              </Button>
              <Button
                onClick={() => setStep(Math.min(2, step + 1))}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Continue
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

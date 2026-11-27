"use client"

import Link from "next/link"

import {
  ArrowUpRight,
  Bell,
  BookOpenText,
  Building2,
  ChevronRight,
  Clock3,
  Copy,
  FileText,
  Heart,
  HelpCircle,
  ListChecks,
  LockKeyhole,
  LogOut,
  Mail,
  Mailbox,
  Pencil,
  ShieldCheck,
  Share2,
  Trash2,
  User,
} from "lucide-react"

import {
  onAuthStateChanged,
} from "firebase/auth"

import {
  useEffect,
  useState,
} from "react"

import {
  logOut,
} from "@/lib/firebase/auth"

import {
  firebaseAuth,
} from "@/lib/firebase/client"

import {
  ensureUserReferralCode,
  watchUserProfile,
  type FirebaseUserProfile,
} from "@/lib/firebase/profile"

import {
  getSavedPropertySlugs,
} from "@/lib/firebase/saved-properties"

import {
  getRecentlyViewedPropertySlugs,
} from "@/lib/firebase/recently-viewed"

import {
  getPropertyInquiries,
} from "@/lib/firebase/inquiries"

import {
  watchUserProperties,
} from "@/lib/firebase/properties"

const emptyProfile: FirebaseUserProfile = {
  uid: "",
  fullName: "",
  email: "",
  phone: "",
  cnic: "",
  businessName: "",
  profileImage: "",
  businessLogo: "",
  referralCode: "",
  referredByCode: "",
}

const calculateProfileCompletion = (
  profile: FirebaseUserProfile
) => {
  const fields = [
    profile.fullName,
    profile.email,
    profile.phone,
    profile.cnic,
    profile.businessName,
    profile.profileImage,
    profile.businessLogo,
  ]

  const completed =
    fields.filter(
      (value) =>
        typeof value ===
          "string" &&
        value.trim().length >
          0
    ).length

  if (fields.length === 0) {
    return 0
  }

  return Math.round(
    (completed /
      fields.length) *
      100
  )
}

interface DashboardCardProps {
  href: string
  label: string
  value: number
  icon: typeof Heart
  iconClassName: string
  iconBackgroundClassName: string
}

interface SettingsLinkProps {
  href: string
  label: string
  icon: typeof Bell
  iconClassName: string
  iconBackgroundClassName: string
  destructive?: boolean
  isLast?: boolean
}

interface SettingsButtonProps {
  label: string
  icon: typeof Bell
  iconClassName: string
  iconBackgroundClassName: string
  onClick: () => void
  destructive?: boolean
  isLast?: boolean
}

const DashboardCard = ({
  href,
  label,
  value,
  icon: Icon,
  iconClassName,
  iconBackgroundClassName,
}: DashboardCardProps) => {
  return (
    <Link
      href={href}
      className="group flex min-h-36 flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary"
    >
      <div className="flex items-start justify-between">
        <div
          className={`flex size-12 items-center justify-center rounded-xl ${iconBackgroundClassName}`}
        >
          <Icon
            className={`size-6 ${iconClassName}`}
          />
        </div>

        <ArrowUpRight className="size-5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>

      <div>
        <p className="text-2xl font-semibold text-foreground">
          {value}
        </p>

        <p className="mt-1 text-sm text-muted-foreground">
          {label}
        </p>
      </div>
    </Link>
  )
}

const SettingsLink = ({
  href,
  label,
  icon: Icon,
  iconClassName,
  iconBackgroundClassName,
  destructive = false,
  isLast = false,
}: SettingsLinkProps) => {
  return (
    <Link
      href={href}
      className={`group flex items-center gap-4 p-4 transition-colors hover:bg-muted/50 ${
        isLast
          ? ""
          : "border-b border-border"
      }`}
    >
      <div
        className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${iconBackgroundClassName}`}
      >
        <Icon
          className={`size-6 ${iconClassName}`}
        />
      </div>

      <span
        className={`min-w-0 flex-1 font-medium ${
          destructive
            ? "text-destructive"
            : "text-foreground"
        }`}
      >
        {label}
      </span>

      <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}

const SettingsButton = ({
  label,
  icon: Icon,
  iconClassName,
  iconBackgroundClassName,
  onClick,
  destructive = false,
  isLast = false,
}: SettingsButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full cursor-pointer items-center gap-4 p-4 text-left transition-colors hover:bg-muted/50 ${
        isLast
          ? ""
          : "border-b border-border"
      }`}
    >
      <div
        className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${iconBackgroundClassName}`}
      >
        <Icon
          className={`size-6 ${iconClassName}`}
        />
      </div>

      <span
        className={`min-w-0 flex-1 font-medium ${
          destructive
            ? "text-destructive"
            : "text-foreground"
        }`}
      >
        {label}
      </span>

      <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </button>
  )
}

const AccountOverviewClient = () => {
  const [
    profile,
    setProfile,
  ] =
    useState<FirebaseUserProfile>(
      emptyProfile
    )

  const [
    listingsCount,
    setListingsCount,
  ] = useState(0)

  const [
    savedCount,
    setSavedCount,
  ] = useState(0)

  const [
    inquiriesCount,
    setInquiriesCount,
  ] = useState(0)

  const [
    recentlyViewedCount,
    setRecentlyViewedCount,
  ] = useState(0)

  const [
    copied,
    setCopied,
  ] = useState(false)

  useEffect(() => {
    let unsubscribeProfile:
      | (() => void)
      | undefined

    let unsubscribeListings:
      | (() => void)
      | undefined

    const syncCounts =
      async () => {
        try {
          const [
            saved,
            inquiries,
            viewed,
          ] =
            await Promise.all([
              getSavedPropertySlugs(),
              getPropertyInquiries(),
              getRecentlyViewedPropertySlugs(),
            ])

          setSavedCount(
            saved.length
          )

          setInquiriesCount(
            inquiries.length
          )

          setRecentlyViewedCount(
            viewed.length
          )
        } catch (error) {
          console.error(
            "Account overview counts failed:",
            error
          )
        }
      }

    const unsubscribeAuth =
      onAuthStateChanged(
        firebaseAuth,
        (user) => {
          unsubscribeProfile?.()

          unsubscribeProfile =
            undefined

          unsubscribeListings?.()

          unsubscribeListings =
            undefined

          if (!user) {
            setProfile(
              emptyProfile
            )

            setListingsCount(0)
            setSavedCount(0)
            setInquiriesCount(
              0
            )
            setRecentlyViewedCount(
              0
            )

            return
          }

          /*
           * Existing users may not have
           * a referralCode yet.
           *
           * This checks Firestore and,
           * if missing, generates and
           * saves a unique referral code.
           */
          void ensureUserReferralCode(
            user.uid
          ).catch((error) => {
            console.error(
              "Failed to ensure referral code:",
              error
            )
          })

          /*
           * Live user profile listener.
           *
           * Once ensureUserReferralCode
           * saves the new code,
           * this listener automatically
           * updates the UI.
           */
          unsubscribeProfile =
            watchUserProfile(
              user.uid,

              (
                nextProfile
              ) => {
                setProfile(
                  nextProfile
                )
              },

              (error) => {
                console.error(
                  "Account overview profile failed:",
                  error
                )
              }
            )

          unsubscribeListings =
            watchUserProperties(
              user.uid,

              (
                properties
              ) => {
                setListingsCount(
                  properties.length
                )
              },

              (error) => {
                console.error(
                  "Account overview listings failed:",
                  error
                )

                setListingsCount(
                  0
                )
              }
            )

          void syncCounts()
        }
      )

    return () => {
      unsubscribeAuth()
      unsubscribeProfile?.()
      unsubscribeListings?.()
    }
  }, [])

  const completion =
    calculateProfileCompletion(
      profile
    )

  const copyReferralCode =
    async () => {
      if (
        !profile.referralCode
      ) {
        return
      }

      try {
        await navigator.clipboard.writeText(
          profile.referralCode
        )

        setCopied(true)

        window.setTimeout(
          () => {
            setCopied(false)
          },
          1500
        )
      } catch {
        setCopied(false)
      }
    }

  const handleDeleteAccount =
    () => {
      const confirmed =
        window.confirm(
          "Are you sure you want to delete your account? This action cannot be undone."
        )

      if (!confirmed) {
        return
      }

      window.alert(
        "Your delete account request has been submitted."
      )
    }

  const handleShareApp =
    async () => {
      const shareData = {
        title:
          "PlotVisitor",

        text:
          "Find verified properties and projects on PlotVisitor.",

        url:
          window.location
            .origin,
      }

      try {
        if (
          navigator.share
        ) {
          await navigator.share(
            shareData
          )

          return
        }

        await navigator.clipboard.writeText(
          window.location
            .origin
        )

        window.alert(
          "App link copied to clipboard."
        )
      } catch {
        return
      }
    }

  const handleLogout =
    async () => {
      const confirmed =
        window.confirm(
          "Are you sure you want to log out?"
        )

      if (!confirmed) {
        return
      }

      try {
        await logOut()

        window.location.href =
          "/auth"
      } catch (error) {
        console.error(
          "Failed to log out:",
          error
        )
      }
    }

  return (
    <div className="flex w-full flex-col gap-6">

      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Account Overview
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Manage your profile and
          account activity.
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

          <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
            {profile.profileImage ? (
              <img
                src={
                  profile.profileImage
                }
                alt={
                  profile.fullName ||
                  "Profile"
                }
                className="size-full object-cover"
              />
            ) : (
              <User className="size-10 text-muted-foreground" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-3">

              <div>
                <h2 className="text-xl font-semibold text-foreground">
                  {profile.fullName ||
                    "Complete your profile"}
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  {profile.phone ||
                    profile.email ||
                    "Add your contact information"}
                </p>

                {completion ===
                  100 && (
                  <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-green-600/30 bg-green-600/10 px-3 py-1 text-sm font-medium text-green-700">
                    <ShieldCheck className="size-4" />

                    Verified Customer
                  </div>
                )}
              </div>

              <Link
                href="/portal/account/profile"
                aria-label="Edit profile"
                className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-opacity hover:opacity-90"
              >
                <Pencil className="size-4" />
              </Link>

            </div>
          </div>

        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between gap-4">

            <p className="font-semibold text-foreground">
              Profile completion
            </p>

            <span className="text-lg font-semibold text-foreground">
              {completion}%
            </span>

          </div>

          <div className="mt-3 h-3 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{
                width: `${completion}%`,
              }}
            />
          </div>

        </div>
      </section>

      {profile.businessName && (
        <Link
          href="/portal/account/profile"
          className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary"
        >
          <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
            {profile.businessLogo ? (
              <img
                src={
                  profile.businessLogo
                }
                alt={
                  profile.businessName
                }
                className="size-full object-cover"
              />
            ) : (
              <Building2 className="size-7 text-muted-foreground" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted-foreground">
              Real estate details
            </p>

            <p className="mt-1 truncate font-semibold text-foreground">
              {
                profile.businessName
              }
            </p>
          </div>

          <Pencil className="size-5 text-muted-foreground" />
        </Link>
      )}

      

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        <DashboardCard
          href="/portal/account/my-listings"
          label="My Listings"
          value={listingsCount}
          icon={
            ListChecks
          }
          iconClassName="text-amber-700"
          iconBackgroundClassName="bg-amber-100"
        />

        <DashboardCard
          href="/portal/account/saved"
          label="Saved"
          value={savedCount}
          icon={Heart}
          iconClassName="text-rose-600"
          iconBackgroundClassName="bg-rose-100"
        />

        <DashboardCard
          href="/portal/account/inquiries"
          label="Inquiries"
          value={
            inquiriesCount
          }
          icon={Mail}
          iconClassName="text-blue-600"
          iconBackgroundClassName="bg-blue-100"
        />

        <DashboardCard
          href="/portal/account/recently-viewd"
          label="Recently Viewed"
          value={
            recentlyViewedCount
          }
          icon={Clock3}
          iconClassName="text-violet-600"
          iconBackgroundClassName="bg-violet-100"
        />

      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-foreground">
          Account Settings
        </h2>

        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">

          <SettingsLink
            href="/portal/notifications"
            label="Notifications"
            icon={Bell}
            iconClassName="text-amber-600"
            iconBackgroundClassName="bg-amber-100"
          />

          <SettingsLink
            href="/auth/forgot-password"
            label="Change Password"
            icon={
              LockKeyhole
            }
            iconClassName="text-blue-600"
            iconBackgroundClassName="bg-blue-100"
          />

          <SettingsButton
            label="Delete Account"
            icon={Trash2}
            iconClassName="text-red-600"
            iconBackgroundClassName="bg-red-100"
            destructive
            isLast
            onClick={
              handleDeleteAccount
            }
          />

        </div>
      </section>

      {/* REFERRAL */}

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">

        <div className="flex items-center justify-between gap-4">

          <h2 className="text-lg font-semibold text-foreground">
            Referral Code
          </h2>

          <button
            type="button"
            onClick={
              copyReferralCode
            }
            disabled={
              !profile.referralCode
            }
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Copy className="size-4" />

            {copied
              ? "Copied"
              : "Copy"}
          </button>

        </div>

        <div className="mt-4 rounded-xl border border-border bg-muted/40 p-4">
          <p className="text-lg font-semibold tracking-wider text-foreground">
            {profile.referralCode ||
              "Generating..."}
          </p>
        </div>

        <p className="mt-3 text-sm text-muted-foreground">
          Share your referral code
          with friends to earn
          rewards.
        </p>

        {profile.referredByCode && (
          <p className="mt-2 text-sm font-medium text-foreground">
            Joined using referral
            code:{" "}
            <span className="text-primary">
              {
                profile.referredByCode
              }
            </span>
          </p>
        )}

      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-foreground">
          App Settings
        </h2>

        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">

          <SettingsLink
            href="/content/terms-conditions"
            label="Terms & Conditions"
            icon={FileText}
            iconClassName="text-slate-600"
            iconBackgroundClassName="bg-slate-100"
          />

          <SettingsLink
            href="/content/privacy-policy"
            label="Privacy Policy"
            icon={
              ShieldCheck
            }
            iconClassName="text-red-600"
            iconBackgroundClassName="bg-red-100"
          />

          <SettingsLink
            href="/contact-us"
            label="Contact Us"
            icon={Mailbox}
            iconClassName="text-blue-600"
            iconBackgroundClassName="bg-blue-100"
          />

          <SettingsLink
            href="/content/blogs"
            label="Blogs"
            icon={
              BookOpenText
            }
            iconClassName="text-yellow-700"
            iconBackgroundClassName="bg-yellow-100"
          />

          <SettingsLink
            href="/portal/account/support"
            label="Help & Support"
            icon={HelpCircle}
            iconClassName="text-red-600"
            iconBackgroundClassName="bg-red-100"
          />

          <SettingsButton
            label="Share App"
            icon={Share2}
            iconClassName="text-blue-600"
            iconBackgroundClassName="bg-blue-100"
            onClick={
              handleShareApp
            }
          />

          <SettingsButton
            label="Logout"
            icon={LogOut}
            iconClassName="text-amber-700"
            iconBackgroundClassName="bg-amber-100"
            isLast
            onClick={
              handleLogout
            }
          />

        </div>
      </section>

    </div>
  )
}

export default AccountOverviewClient
"use client"

import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useState,
} from "react"
import {
  BadgeCheck,
  Check,
  ChevronDown,
  Upload,
} from "lucide-react"

import { useAuthUser } from "@/hooks/use-auth-user"
import {
  getPackagePlans,
  getPlanPrice,
  submitSubscriptionRequest,
  watchUserSubscription,
  type BillingPeriod,
  type FirebasePackagePlan,
  type UserSubscription,
} from "@/lib/firebase/subscription"
import { cn } from "@/lib/utils"
import BackButton from "@/components/shared/BackButton"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

const billingPeriods: {
  value: BillingPeriod
  label: string
}[] = [
  {
    value: "monthly",
    label: "Monthly",
  },
  {
    value: "quarterly",
    label: "Quarterly",
  },
  {
    value: "yearly",
    label: "Yearly",
  },
]

const planFeatures = [
  "Manage property listings",
  "Connect with potential buyers and tenants",
  "Property exposure on our marketplace",
  "Real estate lead generation",
  "Agent/business profile visibility",
  "Listing management tools",
  "Property advertising services",
]

const bankDetails = [
  {
    label: "Bank name",
    value: "UBL",
  },
  {
    label: "IBAN",
    value: "PK39UNIL010900351607239",
  },
  {
    label: "Account number",
    value: "010900351607239",
  },
  {
    label: "Account holder name",
    value: "CA HUBB SMC PVT LTD",
  },
]

const periodLabels: Record<
  BillingPeriod,
  string
> = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  yearly: "Yearly",
}

const formatStatus = (
  value: string | undefined,
  fallback: string
) => {
  if (!value?.trim()) {
    return fallback
  }

  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    )
}

const formatDate = (
  value: unknown
): string => {
  if (!value) {
    return "—"
  }

  let date: Date | null = null

  if (value instanceof Date) {
    date = value
  } else if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof (
      value as {
        toDate?: unknown
      }
    ).toDate === "function"
  ) {
    date = (
      value as {
        toDate: () => Date
      }
    ).toDate()
  } else if (typeof value === "string") {
    const parsed = new Date(value)

    if (!Number.isNaN(parsed.getTime())) {
      date = parsed
    }
  }

  if (!date) {
    return "—"
  }

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }
  ).format(date)
}

const SubscriptionClient = () => {
  const {
    user,
    loading: authLoading,
  } = useAuthUser()

  const [billingPeriod, setBillingPeriod] =
    useState<BillingPeriod>("monthly")

  const [expandedPlan, setExpandedPlan] =
    useState<string | null>(null)

  const [selectedPlan, setSelectedPlan] =
    useState<FirebasePackagePlan | null>(
      null
    )

  const [plans, setPlans] = useState<
    FirebasePackagePlan[]
  >([])

  const [subscription, setSubscription] =
    useState<UserSubscription | null>(
      null
    )

  const [paymentProof, setPaymentProof] =
    useState<File | null>(null)

  const [submitted, setSubmitted] =
    useState(false)

  const [submitting, setSubmitting] =
    useState(false)

  const [loadingPlans, setLoadingPlans] =
    useState(true)

  const [errorMessage, setErrorMessage] =
    useState("")

  useEffect(() => {
    let active = true

    getPackagePlans()
      .then((items) => {
        if (!active) {
          return
        }

        setPlans(items)
      })
      .catch((error) => {
        console.error(
          "Failed to load package plans:",
          error
        )

        if (active) {
          setErrorMessage(
            "Unable to load subscription plans."
          )
        }
      })
      .finally(() => {
        if (active) {
          setLoadingPlans(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!user) {
      return
    }

    const unsubscribe =
      watchUserSubscription(
        user.uid,
        (nextSubscription) => {
          setSubscription(
            nextSubscription
          )
        },
        (error) => {
          console.error(
            "Failed to load subscription:",
            error
          )

          setErrorMessage(
            "Unable to load your subscription."
          )
        }
      )

    return unsubscribe
  }, [user])

  const handleBillingPeriodChange = (
    period: BillingPeriod
  ) => {
    setBillingPeriod(period)
    setExpandedPlan(null)
    setSelectedPlan(null)
    setPaymentProof(null)
    setSubmitted(false)
    setErrorMessage("")
  }

  const handleUpgrade = (
    plan: FirebasePackagePlan
  ) => {
    setSelectedPlan(plan)
    setPaymentProof(null)
    setSubmitted(false)
    setErrorMessage("")

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  }

  const handlePaymentProofChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setPaymentProof(
      event.target.files?.[0] ?? null
    )

    setSubmitted(false)
    setErrorMessage("")
  }

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (!user) {
      setErrorMessage(
        "Please log in before submitting a subscription request."
      )
      return
    }

    if (!selectedPlan) {
      setErrorMessage(
        "Please select a subscription plan."
      )
      return
    }

    if (!paymentProof) {
      setErrorMessage(
        "Please upload your payment proof."
      )
      return
    }

    try {
      setSubmitting(true)
      setSubmitted(false)
      setErrorMessage("")

      await submitSubscriptionRequest({
        uid: user.uid,
        plan: selectedPlan,
        billingPeriod,
        paymentProof,
      })

      setSubmitted(true)
      setPaymentProof(null)
    } catch (error) {
      console.error(
        "Subscription request failed:",
        error
      )

      setErrorMessage(
        "Unable to submit subscription request. Please try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleBackToPlans = () => {
    setSelectedPlan(null)
    setPaymentProof(null)
    setSubmitted(false)
    setErrorMessage("")
  }

  if (authLoading || loadingPlans) {
    return (
      <div className="flex min-h-48 items-center justify-center text-sm text-muted-foreground">
        Loading subscription...
      </div>
    )
  }

  if (selectedPlan) {
    const currentPlanName =
      subscription?.planName || "Basic"

    const currentPlanType =
      subscription?.planType || "Trial"

    const subscriptionStatus =
      formatStatus(
        subscription?.subscriptionStatus,
        subscription
          ? "Pending"
          : "Active"
      )

    const paymentText =
      subscription?.paymentMethod
        ? `${formatStatus(
            subscription.paymentMethod,
            "-"
          )} · ${formatStatus(
            subscription.paymentStatus,
            "-"
          )}`
        : "Trial · not required"

    const listingsText = subscription
      ? `${subscription.postsUsed ?? 0} / ${
          subscription.totalPostsAllowed ??
          0
        } used · ${
          subscription.remainingPosts ?? 0
        } remaining`
      : "0 / 10 used · 10 remaining"

    const featuredListingsText =
      subscription
        ? `${
            subscription.featuredPostsUsed ??
            0
          } / ${
            subscription.featuredPostsAllowed ??
            0
          } used`
        : "0 / 0 used"

    return (
      <div className="flex w-full flex-col gap-6">
        <div className="flex items-center gap-4">
          <BackButton
            fallbackHref="/portal/account/subscription"
            className="shrink-0"
          />

          <h1 className="text-xl font-bold text-foreground">
            Upgrade Plan
          </h1>
        </div>

        <section
          aria-label="Current subscription plan"
          className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <BadgeCheck className="size-6 shrink-0 text-primary" />

              <h2 className="text-lg font-bold text-foreground">
                Current plan
              </h2>
            </div>

            <span className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground">
              {subscriptionStatus}
            </span>
          </div>

          <div className="mt-6 flex flex-col gap-2">
            <h3 className="text-base font-semibold text-foreground">
              {currentPlanName}
            </h3>

            <p className="text-sm text-muted-foreground">
              {formatStatus(
                currentPlanType,
                "Trial"
              )}
            </p>

            <p className="mt-2 text-lg font-bold text-foreground">
              Total paid:{" "}
              {subscription?.totalAmountPaid ??
                0}
            </p>
          </div>

          <dl className="mt-6 grid gap-x-6 gap-y-4 text-sm sm:grid-cols-[180px_1fr]">
            <dt className="text-muted-foreground">
              Period
            </dt>

            <dd className="text-foreground">
              {formatDate(
                subscription?.subscriptionStartDate
              )}{" "}
              →{" "}
              {formatDate(
                subscription?.subscriptionEndDate
              )}
            </dd>

            <dt className="text-muted-foreground">
              Auto-renew
            </dt>

            <dd className="text-foreground">
              {subscription?.autoRenew
                ? "On"
                : "Off"}
            </dd>

            <dt className="text-muted-foreground">
              Payment
            </dt>

            <dd className="text-foreground">
              {paymentText}
            </dd>

            <dt className="text-muted-foreground">
              Listings
            </dt>

            <dd className="text-foreground">
              {listingsText}
            </dd>

            <dt className="text-muted-foreground">
              Featured listings
            </dt>

            <dd className="text-foreground">
              {featuredListingsText}
            </dd>
          </dl>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-bold text-foreground">
            {selectedPlan.planName}
          </h2>

          <p className="text-base font-semibold text-foreground">
            {periodLabels[billingPeriod]}:
            {" "}PKR{" "}
            {getPlanPrice(
              selectedPlan,
              billingPeriod
            ).toLocaleString()}
          </p>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-bold text-foreground">
            Bank transfer
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            {bankDetails.map((detail) => (
              <div
                key={detail.label}
                className="rounded-2xl border border-border bg-card p-5 shadow-sm"
              >
                <p className="text-sm text-muted-foreground">
                  {detail.label}
                </p>

                <p className="mt-1 break-all text-sm font-medium text-foreground">
                  {detail.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Payment proof
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Transfer the amount to the
              account above, then upload a
              screenshot of the transaction.
            </p>
          </div>

          <label
            htmlFor="payment-proof"
            className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-5 text-center shadow-sm transition-colors hover:border-primary"
          >
            <Upload className="size-5 text-primary" />

            <span className="max-w-full truncate text-sm font-semibold text-foreground">
              {paymentProof
                ? paymentProof.name
                : "Upload proof"}
            </span>

            <span className="text-xs text-muted-foreground">
              PNG, JPG, JPEG or WEBP
            </span>
          </label>

          <input
            id="payment-proof"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={
              handlePaymentProofChange
            }
            className="sr-only"
          />

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              {errorMessage}
            </div>
          )}

          {submitted && (
            <div
              role="status"
              className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
            >
              Payment proof submitted
              successfully. Your subscription
              is now in process and will
              remain pending until reviewed
              by the team.
            </div>
          )}

          <Button
            type="submit"
            disabled={
              !paymentProof ||
              submitting ||
              !user
            }
            className="min-h-12 w-full rounded-full font-semibold"
          >
            {submitting
              ? "Submitting..."
              : "Submit"}
          </Button>

          <Button
            type="button"
            variant="ghost"
            onClick={handleBackToPlans}
            className="w-full"
            disabled={submitting}
          >
            Back to plans
          </Button>
        </form>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex items-center gap-4">
        <BackButton
          fallbackHref="/portal/account"
          className="shrink-0"
        />

        <h1 className="text-xl font-bold text-foreground">
          Your plan
        </h1>
      </div>

      {subscription && (
        <section className="rounded-2xl border border-primary/30 bg-card p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">
                Current subscription
              </p>

              <h2 className="mt-1 text-lg font-bold text-foreground">
                {subscription.planName ||
                  "Your plan"}
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                {formatStatus(
                  subscription.planType,
                  "-"
                )}
              </p>
            </div>

            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
              {formatStatus(
                subscription.subscriptionStatus,
                "Pending"
              )}
            </span>
          </div>

          {subscription.paymentStatus && (
            <p className="mt-4 text-sm text-muted-foreground">
              Payment:{" "}
              {formatStatus(
                subscription.paymentStatus,
                "-"
              )}
            </p>
          )}
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold text-foreground">
          Unlock Posting Features
        </h2>

        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          You can review all packages below
          and upgrade whenever you want.
        </p>
      </section>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {errorMessage}
        </div>
      )}

      <section className="flex flex-col gap-5">
        <h2 className="text-lg font-bold text-foreground">
          Available Plans
        </h2>

        <div
          role="tablist"
          aria-label="Billing period"
          className="grid grid-cols-3 border-b border-border"
        >
          {billingPeriods.map((period) => {
            const isActive =
              billingPeriod === period.value

            return (
              <button
                key={period.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() =>
                  handleBillingPeriodChange(
                    period.value
                  )
                }
                className={cn(
                  "relative cursor-pointer px-2 py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:px-3",
                  isActive &&
                    "text-foreground"
                )}
              >
                {period.label}

                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute right-1/2 bottom-0 h-1 w-0 translate-x-1/2 rounded-full bg-primary transition-all",
                    isActive &&
                      "w-16 sm:w-20"
                  )}
                />
              </button>
            )
          })}
        </div>

        {plans.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
            No active subscription plans are
            available in Firebase yet.
          </div>
        ) : (
          <div className="grid items-stretch gap-5 lg:grid-cols-2">
            {plans.map((plan) => {
              const isExpanded =
                expandedPlan === plan.id

              const description =
                plan.planDescription ||
                "Subscription plan for PlotVisitor customers."

              return (
                <Collapsible
                  key={plan.id}
                  open={isExpanded}
                  onOpenChange={(open) =>
                    setExpandedPlan(
                      open
                        ? plan.id
                        : null
                    )
                  }
                  className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
                >
                  <div className="flex h-full flex-col">
                    <div className="lg:grid lg:grid-rows-[auto_auto_8rem]">
                      <h3 className="text-lg font-semibold text-foreground">
                        {plan.planName}
                      </h3>

                      <p className="mt-4 text-lg font-semibold text-foreground">
                        {
                          periodLabels[
                            billingPeriod
                          ]
                        }
                        : PKR{" "}
                        {getPlanPrice(
                          plan,
                          billingPeriod
                        ).toLocaleString()}
                      </p>

                      <p
                        className={cn(
                          "mt-3 text-sm leading-6 text-muted-foreground",
                          !isExpanded &&
                            "line-clamp-3",
                          "lg:line-clamp-none"
                        )}
                      >
                        {description}
                      </p>
                    </div>

                    <CollapsibleTrigger className="mt-5 flex w-full cursor-pointer items-center justify-between gap-4 text-left text-sm font-bold text-foreground lg:hidden">
                      <span>
                        {isExpanded
                          ? "Show less"
                          : "Show details"}
                      </span>

                      <ChevronDown
                        className={cn(
                          "size-5 transition-transform",
                          isExpanded &&
                            "rotate-180"
                        )}
                      />
                    </CollapsibleTrigger>

                    <CollapsibleContent className="lg:hidden">
                      <div className="mt-5 flex flex-col gap-5">
                        <ul className="flex flex-col gap-3">
                          <li className="flex items-start gap-3">
                            <Check className="mt-0.5 size-5 shrink-0 text-primary" />

                            <span className="text-sm leading-6 text-foreground">
                              Publish up to{" "}
                              {
                                plan.maxPropertyListing
                              }{" "}
                              property listings
                            </span>
                          </li>

                          {planFeatures.map(
                            (feature) => (
                              <li
                                key={
                                  feature
                                }
                                className="flex items-start gap-3"
                              >
                                <Check className="mt-0.5 size-5 shrink-0 text-primary" />

                                <span className="text-sm leading-6 text-foreground">
                                  {
                                    feature
                                  }
                                </span>
                              </li>
                            )
                          )}
                        </ul>

                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            handleUpgrade(
                              plan
                            )
                          }
                          className="min-h-11 w-full rounded-xl font-semibold"
                        >
                          Upgrade
                        </Button>
                      </div>
                    </CollapsibleContent>

                    <div className="hidden flex-1 flex-col border-t border-border pt-6 lg:flex">
                      <ul className="flex flex-col gap-3">
                        <li className="flex items-start gap-3">
                          <Check className="mt-0.5 size-5 shrink-0 text-primary" />

                          <span className="text-sm leading-6 text-foreground">
                            Publish up to{" "}
                            {
                              plan.maxPropertyListing
                            }{" "}
                            property listings
                          </span>
                        </li>

                        {planFeatures.map(
                          (feature) => (
                            <li
                              key={
                                feature
                              }
                              className="flex items-start gap-3"
                            >
                              <Check className="mt-0.5 size-5 shrink-0 text-primary" />

                              <span className="text-sm leading-6 text-foreground">
                                {
                                  feature
                                }
                              </span>
                            </li>
                          )
                        )}
                      </ul>

                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          handleUpgrade(
                            plan
                          )
                        }
                        className="mt-6 min-h-11 w-full rounded-xl font-semibold"
                      >
                        Upgrade
                      </Button>
                    </div>
                  </div>
                </Collapsible>
              )
            })}
          </div>
        )}
      </section>

      <p className="text-sm leading-6 text-muted-foreground">
        Subscription is required only for
        posting ads.
        <br />
        Browsing is free for all users.
      </p>
    </div>
  )
}

export default SubscriptionClient
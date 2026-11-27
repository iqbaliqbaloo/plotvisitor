"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import {
  Building2,
  Camera,
  IdCard,
  ImagePlus,
  Loader2,
  Mail,
  Phone,
  User,
  X,
} from "lucide-react"

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react"

import {
  Controller,
  useForm,
} from "react-hook-form"

import { useAuthUser } from "@/hooks/use-auth-user"

import {
  saveUserProfile,
  watchUserProfile,
} from "@/lib/firebase/profile"

import { Button } from "@/components/ui/button"

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"

import { Input } from "@/components/ui/input"

import {
  profileSchema,
  type ProfileValues,
} from "@/schemas/profile-schema"

const acceptedImageTypes = [
  "image/jpeg",
  "image/png",
]

const maximumImageSize =
  5 * 1024 * 1024

const sanitizeFullName = (
  value: string
) => {
  return value
    .replace(/[^\p{L}\s]/gu, "")
    .replace(/\s{2,}/g, " ")
    .slice(0, 50)
}

const sanitizeEmail = (
  value: string
) => {
  return value
    .replace(/\s/g, "")
    .slice(0, 254)
}

const sanitizePhone = (
  value: string
) => {
  return value
    .replace(/\D/g, "")
    .slice(0, 11)
}

const formatCnic = (
  value: string
) => {
  const digits =
    value
      .replace(/\D/g, "")
      .slice(0, 13)

  if (digits.length <= 5) {
    return digits
  }

  if (digits.length <= 12) {
    return `${digits.slice(
      0,
      5
    )}-${digits.slice(5)}`
  }

  return `${digits.slice(
    0,
    5
  )}-${digits.slice(
    5,
    12
  )}-${digits.slice(12)}`
}

const sanitizeBusinessName = (
  value: string
) => {
  return value
    .replace(
      /[^\p{L}\p{N}\s&.,'()-]/gu,
      ""
    )
    .replace(/\s{2,}/g, " ")
    .slice(0, 80)
}

const ProfileClient = () => {
  const {
    user,
    loading: authLoading,
  } = useAuthUser()

  const profileInputRef =
    useRef<HTMLInputElement>(null)

  const businessLogoInputRef =
    useRef<HTMLInputElement>(null)

  const [profileImage, setProfileImage] =
    useState<File | null>(null)

  const [
    profilePreview,
    setProfilePreview,
  ] = useState("")

  const [
    profileImageError,
    setProfileImageError,
  ] = useState("")

  const [
    businessLogo,
    setBusinessLogo,
  ] = useState<File | null>(null)

  const [
    businessLogoPreview,
    setBusinessLogoPreview,
  ] = useState("")

  const [
    businessLogoError,
    setBusinessLogoError,
  ] = useState("")

  const [
    loadingProfile,
    setLoadingProfile,
  ] = useState(true)

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("")

  const [
    successMessage,
    setSuccessMessage,
  ] = useState("")

  const form =
    useForm<ProfileValues>({
      resolver:
        zodResolver(profileSchema),

      defaultValues: {
        fullName: "",
        email: "",
        phone: "",
        cnic: "",
        businessName: "",
      },

      mode: "onTouched",
      reValidateMode: "onChange",
    })

  useEffect(() => {
    if (!user) {
      return
    }

    const unsubscribe =
      watchUserProfile(
        user.uid,

        (profile) => {
          form.reset({
            fullName:
              profile.fullName,

            email:
              profile.email ||
              user.email ||
              "",

            phone:
              profile.phone,

            cnic:
              profile.cnic,

            businessName:
              profile.businessName,
          })

          setProfilePreview(
            profile.profileImage
          )

          setBusinessLogoPreview(
            profile.businessLogo
          )

          setLoadingProfile(false)
          setErrorMessage("")
        },

        (error) => {
          console.error(
            "Profile load failed:",
            error
          )

          setLoadingProfile(false)

          setErrorMessage(
            "Unable to load your profile."
          )
        }
      )

    return unsubscribe
  }, [
    user,
    form,
  ])

  const validateImage = (
    file: File
  ) => {
    if (
      !acceptedImageTypes.includes(
        file.type
      )
    ) {
      return "Only JPG and PNG images are allowed."
    }

    if (
      file.size >
      maximumImageSize
    ) {
      return "Image size cannot be greater than 5 MB."
    }

    return ""
  }

  const handleProfileImageChange = (
    event:
      ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      event.target.files?.[0]

    if (!file) {
      return
    }

    const validationError =
      validateImage(file)

    if (validationError) {
      setProfileImageError(
        validationError
      )

      event.target.value = ""

      return
    }

    setProfileImage(file)

    setProfilePreview(
      URL.createObjectURL(file)
    )

    setProfileImageError("")
    setSuccessMessage("")
  }

  const handleBusinessLogoChange = (
    event:
      ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      event.target.files?.[0]

    if (!file) {
      return
    }

    const validationError =
      validateImage(file)

    if (validationError) {
      setBusinessLogoError(
        validationError
      )

      event.target.value = ""

      return
    }

    setBusinessLogo(file)

    setBusinessLogoPreview(
      URL.createObjectURL(file)
    )

    setBusinessLogoError("")
    setSuccessMessage("")
  }

  const removeProfileImage = () => {
    setProfileImage(null)
    setProfilePreview("")
    setProfileImageError("")
    setSuccessMessage("")

    if (
      profileInputRef.current
    ) {
      profileInputRef.current.value =
        ""
    }
  }

  const removeBusinessLogo = () => {
    setBusinessLogo(null)

    setBusinessLogoPreview("")

    setBusinessLogoError("")
    setSuccessMessage("")

    if (
      businessLogoInputRef.current
    ) {
      businessLogoInputRef.current.value =
        ""
    }
  }

  const onSubmit = async (
    values: ProfileValues
  ) => {
    if (!user) {
      setErrorMessage(
        "Please log in before saving your profile."
      )

      return
    }

    try {
      setErrorMessage("")
      setSuccessMessage("")

      const result =
        await saveUserProfile({
          uid: user.uid,

          values,

          profileImage,

          businessLogo,

          existingProfileImage:
            profilePreview,

          existingBusinessLogo:
            businessLogoPreview,
        })

      setProfilePreview(
        result.profileImageUrl
      )

      setBusinessLogoPreview(
        result.businessLogoUrl
      )

      setProfileImage(null)
      setBusinessLogo(null)

      setSuccessMessage(
        "Profile updated successfully."
      )
    } catch (error) {
      console.error(
        "Profile update failed:",
        error
      )

      setErrorMessage(
        "Unable to save your profile. Please try again."
      )
    }
  }

  if (
    authLoading ||
    (user && loadingProfile)
  ) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">
          Please log in to manage
          your profile.
        </p>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Profile
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Add and manage your
          profile information.
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          {successMessage}
        </div>
      )}

      <form
        onSubmit={
          form.handleSubmit(
            onSubmit
          )
        }
        noValidate
        className="flex w-full flex-col gap-6"
      >
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="relative shrink-0">
              <div className="flex size-28 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary">
                {profilePreview ? (
                  <img
                    src={
                      profilePreview
                    }
                    alt="Profile preview"
                    className="size-full object-cover"
                  />
                ) : (
                  <User className="size-12 text-muted-foreground" />
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  profileInputRef.current?.click()
                }
                aria-label="Upload profile picture"
                className="absolute right-0 bottom-0 flex size-9 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground shadow-sm"
              >
                <Camera className="size-4" />
              </button>
            </div>

            <div className="flex flex-1 flex-col items-center gap-2 text-center sm:items-start sm:text-left">
              <h2 className="font-semibold text-foreground">
                Profile picture
              </h2>

              <p className="text-sm text-muted-foreground">
                JPG or PNG, maximum
                5 MB.
              </p>

              <input
                ref={profileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={
                  handleProfileImageChange
                }
                className="hidden"
              />

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    profileInputRef.current?.click()
                  }
                >
                  <ImagePlus />
                  Upload picture
                </Button>

                {profilePreview && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={
                      removeProfileImage
                    }
                  >
                    <X />
                    Remove
                  </Button>
                )}
              </div>

              {profileImageError && (
                <p className="text-sm text-destructive">
                  {
                    profileImageError
                  }
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <FieldGroup>
            <div className="grid gap-5 md:grid-cols-2">
              <Controller
                name="fullName"
                control={
                  form.control
                }
                render={({
                  field,
                  fieldState,
                }) => (
                  <Field
                    data-invalid={
                      fieldState.invalid
                    }
                  >
                    <FieldLabel htmlFor="profile-full-name">
                      Full Name
                    </FieldLabel>

                    <div className="relative">
                      <User className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                      <Input
                        {...field}
                        id="profile-full-name"
                        placeholder="Enter your full name"
                        autoComplete="name"
                        maxLength={
                          50
                        }
                        className="pl-10"
                        onChange={(
                          event
                        ) =>
                          field.onChange(
                            sanitizeFullName(
                              event
                                .target
                                .value
                            )
                          )
                        }
                      />
                    </div>

                    {fieldState.invalid && (
                      <FieldError
                        errors={[
                          fieldState.error,
                        ]}
                      />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="email"
                control={
                  form.control
                }
                render={({
                  field,
                  fieldState,
                }) => (
                  <Field
                    data-invalid={
                      fieldState.invalid
                    }
                  >
                    <FieldLabel htmlFor="profile-email">
                      Email Address
                    </FieldLabel>

                    <div className="relative">
                      <Mail className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                      <Input
                        {...field}
                        id="profile-email"
                        type="email"
                        autoComplete="email"
                        className="pl-10"
                        onChange={(
                          event
                        ) =>
                          field.onChange(
                            sanitizeEmail(
                              event
                                .target
                                .value
                            )
                          )
                        }
                      />
                    </div>

                    {fieldState.invalid && (
                      <FieldError
                        errors={[
                          fieldState.error,
                        ]}
                      />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="phone"
                control={
                  form.control
                }
                render={({
                  field,
                  fieldState,
                }) => (
                  <Field
                    data-invalid={
                      fieldState.invalid
                    }
                  >
                    <FieldLabel htmlFor="profile-phone">
                      Phone Number
                    </FieldLabel>

                    <div className="relative">
                      <Phone className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                      <Input
                        {...field}
                        id="profile-phone"
                        type="tel"
                        inputMode="numeric"
                        placeholder="03123456789"
                        className="pl-10"
                        onChange={(
                          event
                        ) =>
                          field.onChange(
                            sanitizePhone(
                              event
                                .target
                                .value
                            )
                          )
                        }
                      />
                    </div>

                    {fieldState.invalid && (
                      <FieldError
                        errors={[
                          fieldState.error,
                        ]}
                      />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="cnic"
                control={
                  form.control
                }
                render={({
                  field,
                  fieldState,
                }) => (
                  <Field
                    data-invalid={
                      fieldState.invalid
                    }
                  >
                    <FieldLabel htmlFor="profile-cnic">
                      CNIC
                    </FieldLabel>

                    <div className="relative">
                      <IdCard className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                      <Input
                        {...field}
                        id="profile-cnic"
                        inputMode="numeric"
                        placeholder="12345-1234567-1"
                        className="pl-10"
                        onChange={(
                          event
                        ) =>
                          field.onChange(
                            formatCnic(
                              event
                                .target
                                .value
                            )
                          )
                        }
                      />
                    </div>

                    {fieldState.invalid && (
                      <FieldError
                        errors={[
                          fieldState.error,
                        ]}
                      />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="businessName"
                control={
                  form.control
                }
                render={({
                  field,
                  fieldState,
                }) => (
                  <Field
                    data-invalid={
                      fieldState.invalid
                    }
                    className="md:col-span-2"
                  >
                    <FieldLabel htmlFor="profile-business-name">
                      Real Estate Name
                    </FieldLabel>

                    <div className="relative">
                      <Building2 className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

                      <Input
                        {...field}
                        id="profile-business-name"
                        className="pl-10"
                        onChange={(
                          event
                        ) =>
                          field.onChange(
                            sanitizeBusinessName(
                              event
                                .target
                                .value
                            )
                          )
                        }
                      />
                    </div>

                    {fieldState.invalid && (
                      <FieldError
                        errors={[
                          fieldState.error,
                        ]}
                      />
                    )}
                  </Field>
                )}
              />
            </div>
          </FieldGroup>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex size-20 items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary">
              {businessLogoPreview ? (
                <img
                  src={
                    businessLogoPreview
                  }
                  alt="Real estate logo"
                  className="size-full object-cover"
                />
              ) : (
                <Building2 className="size-8 text-muted-foreground" />
              )}
            </div>

            <div className="flex-1">
              <h2 className="font-semibold">
                Real estate logo
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Optional JPG or PNG,
                maximum 5 MB.
              </p>

              {businessLogoError && (
                <p className="mt-2 text-sm text-destructive">
                  {
                    businessLogoError
                  }
                </p>
              )}
            </div>

            <input
              ref={
                businessLogoInputRef
              }
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              onChange={
                handleBusinessLogoChange
              }
              className="hidden"
            />

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  businessLogoInputRef.current?.click()
                }
              >
                <ImagePlus />
                Upload logo
              </Button>

              {businessLogoPreview && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={
                    removeBusinessLogo
                  }
                >
                  <X />
                  Remove
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={
              form.formState
                .isSubmitting
            }
          >
            {form.formState
              .isSubmitting && (
              <Loader2 className="animate-spin" />
            )}

            Save changes
          </Button>
        </div>
      </form>
    </div>
  )
}

export default ProfileClient
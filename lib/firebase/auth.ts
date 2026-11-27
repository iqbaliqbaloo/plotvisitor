import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type ConfirmationResult,
} from "firebase/auth"

import { firebaseAuth } from "@/lib/firebase/client"

export const signUpWithEmail = (email: string, password: string) => {
  return createUserWithEmailAndPassword(firebaseAuth, email, password)
}

export const signInWithEmail = (email: string, password: string) => {
  return signInWithEmailAndPassword(firebaseAuth, email, password)
}

export const logOut = () => {
  return signOut(firebaseAuth)
}

export const sendResetPasswordEmail = (email: string) => {
  return sendPasswordResetEmail(firebaseAuth, email)
}

export function createPhoneRecaptcha(containerId: string) {
  return new RecaptchaVerifier(firebaseAuth, containerId, { size: "invisible" })
}

export function sendPhoneLoginCode(phoneNumber: string, verifier: RecaptchaVerifier): Promise<ConfirmationResult> {
  return signInWithPhoneNumber(firebaseAuth, phoneNumber, verifier)
}

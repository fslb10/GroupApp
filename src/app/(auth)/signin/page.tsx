import AuthForm from "../AuthForm";
import { signInAction } from "../actions";

export default function SignInPage() {
  return <AuthForm mode="signin" action={signInAction} />;
}

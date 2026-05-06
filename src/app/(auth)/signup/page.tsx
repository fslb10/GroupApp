import AuthForm from "../AuthForm";
import { signUpAction } from "../actions";

export default function SignUpPage() {
  return <AuthForm mode="signup" action={signUpAction} />;
}

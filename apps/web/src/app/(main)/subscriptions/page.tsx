import { redirect } from "next/navigation";

/** Plans live on the Plans & purchases page. */
export default function Page() {
  redirect("/purchases#plans");
}

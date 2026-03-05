import { getUserType } from "@/lib/helpers/get-user-type";

export default async function AccountPageLayout({
  hotel,
  user
}: {
  hotel?: React.ReactNode;
  user?: React.ReactNode;
}) {
  let userType = null;
  try {
    userType = await getUserType();
  } catch {
    userType = null;
  }

  return <div>{userType === "hotelOwner" ? hotel : user}</div>;
}

import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

// These are the "Private Property" routes. 
// If a guest tries to go here, they get bounced to the login page.
export const config = { 
  matcher: [
    "/journal", 
    "/garden", 
    "/profile", 
    "/progress",
    "/sprout"
  ] 
};
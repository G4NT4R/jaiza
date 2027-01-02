import type { MerchantTeamMessages } from "../fr/merchant-team";

export const merchantTeam: MerchantTeamMessages = {
  meta: {
    title: "Team",
  },
  header: {
    eyebrow: "Access & roles",
    title: "Team",
    description:
      "Add managers and cashiers, and restrict each member to a single location when needed.",
  },
  roles: {
    owner: "Owner",
    manager: "Manager",
    cashier: "Cashier",
  },
  roleHints: {
    owner: "Full access: locations, team, activity log and subscription.",
    manager: "Runs the programme, clients and terminal. No access to team or subscription.",
    cashier: "Access to the checkout terminal of the assigned location only.",
  },
  allLocations: "All locations",
  scopeLocation: "Location",
  create: {
    title: "Add a member",
    description: "The member signs in with this email address and the chosen password.",
    name: "Full name",
    email: "Login email",
    password: "Temporary password",
    passwordHint: "8 characters minimum, with a letter and a digit.",
    role: "Role",
    location: "Location",
    locationAll: "All locations",
    submit: "Add member",
    pending: "Adding.",
  },
  listLabel: "Team members",
  you: "You",
  since: "Since",
  update: "Update",
  updating: "Updating.",
  remove: "Remove",
  removeConfirm: "Remove this member? Their access will be revoked immediately.",
  flash: {
    removed: "Member removed from the team.",
  },
  ownerLocked: "The owner cannot be removed or demoted.",
  empty: "No member yet.",
};


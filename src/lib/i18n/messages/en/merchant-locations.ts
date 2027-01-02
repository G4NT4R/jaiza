import type { MerchantLocationsMessages } from "../fr/merchant-locations";

export const merchantLocations: MerchantLocationsMessages = {
  meta: {
    title: "Locations",
  },
  header: {
    eyebrow: "Network",
    title: "Locations",
    description:
      "Each location has its own QR, clients and statistics. Switch location from the sidebar.",
  },
  stats: {
    clients: "Clients",
    visits30d: "Visits (30 d)",
    rewards30d: "Rewards (30 d)",
    devices: "Active terminals",
    members: "Assigned members",
  },
  listLabel: "Your locations",
  activeBadge: "Active location",
  current: "You are viewing this location",
  publicPage: "Join page",
  openPage: "Open",
  ownerOnly:
    "Only the owner can create or edit a location. You can view the statistics of your locations.",
  create: {
    title: "New location",
    description:
      "The loyalty programme and rewards of the active location are copied so you can start right away.",
    name: "Location name",
    namePlaceholder: "Café Zellige - Anfa",
    address: "Address",
    addressPlaceholder: "12 rue Jean Jaurès, Casablanca",
    timezone: "Time zone",
    submit: "Create location",
    pending: "Creating.",
  },
  edit: {
    title: "Edit",
    name: "Name",
    address: "Address",
    timezone: "Time zone",
    submit: "Save",
    pending: "Saving.",
    cancel: "Cancel",
  },
};


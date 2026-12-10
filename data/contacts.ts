import type { Contact } from "@/types";
import { colorFor } from "@/lib/utils";

type Seed = Pick<Contact, "id" | "name" | "phone" | "upiId">;

const PEOPLE: Seed[] = [
  { id: "c01", name: "Karthik Raja", phone: "9840123456", upiId: "karthikraja@zohdfc" },
  { id: "c02", name: "Priya Dharshini", phone: "9884012345", upiId: "priyadharshini@zoicici" },
  { id: "c03", name: "Arun Prakash", phone: "9000123498", upiId: "arunprakash@zosbi" },
  { id: "c04", name: "Divya Bharathi", phone: "9811045632", upiId: "divya.b@zoaxis" },
  { id: "c05", name: "Vignesh Kumar", phone: "9791034567", upiId: "vignesh.k@zohdfc" },
  { id: "c06", name: "Meenakshi Sundaram", phone: "9876501234", upiId: "meenakshi.s@zosbi" },
  { id: "c07", name: "Saravanan P", phone: "9825012345", upiId: "saravanan.p@zoicici" },
  { id: "c08", name: "Kavitha Ramesh", phone: "9940156789", upiId: "kavitha.r@zoaxis" },
  { id: "c09", name: "Balaji Venkatesh", phone: "9846012378", upiId: "balaji.v@zoiob" },
  { id: "c10", name: "Nandhini Selvam", phone: "9810098765", upiId: "nandhini.s@zokotak" },
  { id: "c11", name: "Gokul Raj", phone: "9895012346", upiId: "gokulraj@zohdfc" },
  { id: "c12", name: "Revathi Krishnan", phone: "9845098761", upiId: "revathi.k@zoicici" },
  { id: "c13", name: "Lakshmi Narayanan", phone: "9443012345", upiId: "lakshmi.n@zoiob" },
  { id: "c14", name: "Murugan Selvaraj", phone: "9822098760", upiId: "murugan.s@zoaxis" },
  { id: "c15", name: "Thamarai Selvi", phone: "9930012347", upiId: "thamaraiselvi@zosbi" },
];

export const SEED_CONTACTS: Contact[] = PEOPLE.map((p) => ({
  ...p,
  kind: "person",
  verified: true,
  color: colorFor(p.name),
}));

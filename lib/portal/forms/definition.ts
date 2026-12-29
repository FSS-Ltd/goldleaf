import { sessionEndLabel, sessionStartLabel } from "../../../content/site";

export const formKeys = ["registration", "collection", "health", "about", "photos", "faith"] as const;
export type FormKey = (typeof formKeys)[number];

interface BaseField {
  id: string;
  label: string;
  hint?: string;
  required?: boolean;
  /** Message shown when a required answer is missing, without the final full stop. */
  error?: string;
  showIf?: { field: string; equals: string | boolean };
  autoComplete?: "name" | "tel" | "email" | "street-address";
}

export type SimpleField = BaseField & (
  | { kind: "text" | "longtext" | "tel" | "email" | "tick" }
  | { kind: "date"; birthDate?: boolean }
  | { kind: "choice" | "choices"; options: readonly string[] }
  | { kind: "yesno"; other?: "Prefer not to say" }
);

export type RowsField = BaseField & {
  kind: "rows";
  columns: SimpleField[];
  min: number;
  max: number;
  rowLabel: string;
};

export type FormField = SimpleField | RowsField;

export interface FormDefinition {
  key: FormKey;
  version: string;
  number: number;
  title: string;
  summary: string;
  intro?: string;
  optional: boolean;
  sections: { id: string; title: string; intro?: string; fields: FormField[] }[];
  notesTitle?: string;
  notes?: string[];
  declaration?: string;
  /** An extra tick the signer must give. Kept with the signed record. */
  confirmation?: string;
  signature: boolean;
}

const version = "2027-01.2";

const person: SimpleField[] = [
  { id: "name", kind: "text", label: "Name", required: true, error: "Enter a name" },
  { id: "relationship", kind: "text", label: "Relationship", required: true, error: "Enter the relationship to your child" },
  { id: "mobile", kind: "tel", label: "Mobile", required: true, error: "Enter a mobile number" },
];

const photo = (id: string, label: string): SimpleField => ({
  id, kind: "yesno", label, required: true, error: "Choose Yes or No",
});

const about = (id: string, label: string, showIf?: SimpleField["showIf"]): SimpleField => ({ id, kind: "longtext", label, ...(showIf && { showIf }) });

/** Health details need the parent's explicit agreement before any are saved, so this is its own first step. */
const agreement = (label: string): FormDefinition["sections"][number] => ({
  id: "agreement",
  title: "Before you start",
  intro: "We need your agreement before you give us any health details. You can withdraw it at any time by emailing us. If you would rather not agree, email us and we will talk it through.",
  fields: [{ id: "agree", kind: "tick", label, required: true, error: "Tick the box to agree before you carry on" }],
});

/** True unless the form starts with an agreement that has not been ticked. */
export const hasAgreed = (form: FormDefinition, answers: Record<string, unknown>) =>
  form.sections[0].id !== "agreement" || answers.agree === true;

export const familyForms: Record<FormKey, FormDefinition> = {
  registration: {
    key: "registration",
    version,
    number: 1,
    title: "Registration Form",
    summary: "Details about your child, parents or carers and sessions.",
    intro: "Please complete one form per child by Friday 1st January. All information is kept securely and used only to care for and teach your child.",
    optional: false,
    sections: [
      {
        id: "child",
        title: "Child's details",
        fields: [
          { id: "childFullName", kind: "text", label: "Full name", required: true, error: "Enter your child's full name" },
          { id: "childPreferredName", kind: "text", label: "Name they like to be called" },
          { id: "dateOfBirth", kind: "date", label: "Date of birth", birthDate: true, required: true, error: "Enter your child's date of birth" },
          { id: "gender", kind: "text", label: "Gender (optional)" },
          { id: "homeAddress", kind: "longtext", label: "Home address", required: true, error: "Enter your child's home address" },
          { id: "postcode", kind: "text", label: "Postcode", required: true, error: "Enter the postcode" },
        ],
      },
      {
        id: "parent1",
        title: "Parent / carer 1",
        fields: [
          { id: "parent1Name", kind: "text", label: "Full name", required: true, error: "Enter the full name of parent or carer 1", autoComplete: "name" },
          { id: "parent1Relationship", kind: "text", label: "Relationship to child", required: true, error: "Enter the relationship to your child" },
          { id: "parent1Mobile", kind: "tel", label: "Mobile", required: true, error: "Enter a mobile number for parent or carer 1", autoComplete: "tel" },
          { id: "parent1Email", kind: "email", label: "Email", required: true, error: "Enter an email address for parent or carer 1", autoComplete: "email" },
          { id: "parent1Address", kind: "longtext", label: "Address (if different from child's)", autoComplete: "street-address" },
          { id: "parent1Responsibility", kind: "tick", label: "Has parental responsibility" },
        ],
      },
      {
        id: "parent2",
        title: "Parent / carer 2",
        fields: [
          { id: "hasParent2", kind: "yesno", label: "Is there a second parent or carer?", required: true, error: "Choose Yes or No" },
          { id: "parent2Name", kind: "text", label: "Full name", required: true, error: "Enter the full name of parent or carer 2", showIf: { field: "hasParent2", equals: true } },
          { id: "parent2Relationship", kind: "text", label: "Relationship to child", required: true, error: "Enter their relationship to your child", showIf: { field: "hasParent2", equals: true } },
          { id: "parent2Mobile", kind: "tel", label: "Mobile", showIf: { field: "hasParent2", equals: true } },
          { id: "parent2Email", kind: "email", label: "Email", showIf: { field: "hasParent2", equals: true } },
          { id: "parent2Address", kind: "longtext", label: "Address (if different from child's)", showIf: { field: "hasParent2", equals: true } },
          { id: "parent2Responsibility", kind: "tick", label: "Has parental responsibility", showIf: { field: "hasParent2", equals: true } },
        ],
      },
      {
        id: "contact",
        title: "Contact restrictions",
        fields: [
          { id: "contactRestriction", kind: "yesno", label: "Is there anyone who must not collect or have contact with your child?", hint: "Court orders etc.", required: true, error: "Choose Yes or No" },
          { id: "contactDetails", kind: "longtext", label: "Please give details", required: true, error: "Tell us who must not collect or have contact with your child", showIf: { field: "contactRestriction", equals: true } },
        ],
      },
      {
        id: "sessions",
        title: "Sessions",
        intro: `Sessions run ${sessionStartLabel} to ${sessionEndLabel}`,
        fields: [
          { id: "sessionType", kind: "choice", label: "Session type", options: ["Small group (church room)", "One to one at church", "One to one at home"], required: true, error: "Choose a session type" },
          { id: "days", kind: "choices", label: "Days", options: ["Mon", "Tue", "Wed", "Thu", "Fri"], required: true, error: "Choose at least one day" },
          { id: "startDate", kind: "date", label: "Start date", required: true, error: "Enter a start date" },
          { id: "startRequest", kind: "tick", label: "Please start on this date, even if it is within 14 days of confirming the place. If I cancel in those 14 days, I will pay for the sessions already provided.", required: true, error: "Tick the box to ask us to start on this date" },
          { id: "monthlyFee", kind: "text", label: "Monthly fee", hint: "The amount agreed with Goldleaf.", required: true, error: "Enter the monthly fee you agreed with Goldleaf" },
        ],
      },
    ],
    declaration: "I confirm that the information on these forms is correct, and I will let Goldleaf know of any changes. I have read and agree to the Goldleaf Terms and Conditions. I understand that fees are paid monthly in advance, on the 1st of each month (January 2027 fees by 1st January 2027), and that my child's place is confirmed once payment is received.",
    confirmation: "I have parental responsibility for this child.",
    signature: true,
  },
  collection: {
    key: "collection",
    version,
    number: 2,
    title: "Emergency Contacts & Collection",
    summary: "Who we can call and who may collect your child.",
    optional: false,
    sections: [
      {
        id: "emergency",
        title: "Emergency contacts",
        intro: "Please give at least two people, other than the parents on Form 1, whom we can call if we can't reach you.",
        fields: [
          { id: "contacts", kind: "rows", label: "Emergency contacts", rowLabel: "contact", min: 2, max: 3, required: true, error: "Add at least two emergency contacts", columns: [...person, { id: "otherPhone", kind: "tel", label: "Other phone" }] },
        ],
      },
      {
        id: "collection",
        title: "Adults allowed to collect your child",
        intro: "Children will only be released to the adults named here. If someone not on this list needs to collect, please tell us in advance and give them the collection password.",
        fields: [
          { id: "collectors", kind: "rows", label: "Adults allowed to collect your child", hint: "Include the parents if they will collect.", rowLabel: "adult", min: 1, max: 4, required: true, error: "Add at least one adult who may collect your child", columns: person },
          { id: "password", kind: "text", label: "Collection password (a word only you and your named adults know)", required: true, error: "Enter a collection password" },
        ],
      },
    ],
    notes: [`Sessions finish at ${sessionEndLabel}, and children should be collected promptly. If you are running late, please call or message as soon as possible. Children are signed in and out at every session.`],
    signature: true,
  },
  health: {
    key: "health",
    version,
    number: 3,
    title: "Health & Medical Information",
    summary: "Allergies, medical needs, food, toileting, doctor and consent.",
    optional: false,
    sections: [
      agreement("I agree to Goldleaf using the health and food details on this form to care for my child, as the privacy notice explains."),
      {
        id: "allergies",
        title: "Allergies",
        fields: [
          { id: "hasAllergies", kind: "yesno", label: "Does your child have any allergies (food, medicine, plasters, animals, other)?", required: true, error: "Choose Yes or No" },
          {
            id: "allergies", kind: "rows", label: "Allergies", rowLabel: "allergy", min: 1, max: 6, required: true, error: "Add at least one allergy", showIf: { field: "hasAllergies", equals: true },
            columns: [
              { id: "allergy", kind: "text", label: "Allergy", required: true, error: "Enter the allergy" },
              { id: "reaction", kind: "longtext", label: "Reaction / symptoms", required: true, error: "Describe the reaction or symptoms" },
              { id: "action", kind: "longtext", label: "What to do (including any medication, e.g. antihistamine or adrenaline pen)", required: true, error: "Tell us what to do" },
            ],
          },
        ],
      },
      {
        id: "medical",
        title: "Medical needs",
        fields: [
          { id: "conditions", kind: "longtext", label: "Medical conditions we should know about", hint: "Leave blank if none." },
          { id: "medication", kind: "longtext", label: "Regular medication (name, dose, when)", hint: "Medication given at sessions needs a separate signed consent. Leave blank if none." },
          { id: "immunisations", kind: "yesno", other: "Prefer not to say", label: "Is your child up to date with routine immunisations?", required: true, error: "Choose an answer" },
        ],
      },
      {
        id: "food",
        title: "Food and snack time",
        fields: [
          { id: "dietary", kind: "longtext", label: "Dietary requirements (e.g. vegetarian, halal, dairy-free)", hint: "Leave blank if none." },
          { id: "snackFoods", kind: "longtext", label: "Foods you are happy for your child to have at snack time (we only offer foods you approve)" },
        ],
      },
      {
        id: "toileting",
        title: "Toileting",
        fields: [
          { id: "toileting", kind: "choice", label: "Toileting", options: ["In nappies", "Toilet training", "Fully toilet trained"], required: true, error: "Choose an answer" },
          { id: "toiletWords", kind: "text", label: "Words your child uses for the toilet" },
        ],
      },
      {
        id: "doctor",
        title: "Doctor",
        fields: [
          { id: "gpName", kind: "text", label: "GP name", required: true, error: "Enter the GP name" },
          { id: "gpSurgery", kind: "text", label: "Surgery and address", required: true, error: "Enter the surgery and address" },
          { id: "gpPhone", kind: "tel", label: "Phone", required: true, error: "Enter the surgery phone number" },
        ],
      },
      {
        id: "consent",
        title: "Consent",
        fields: [
          { id: "firstAidConsent", kind: "yesno", label: "I consent to basic first aid being given (e.g. cleaning a graze, applying a plaster or cold compress).", required: true, error: "Choose Yes or No" },
          { id: "emergencyConsent", kind: "yesno", label: "In an emergency, if I cannot be reached, I consent to my child receiving any emergency treatment advised by medical professionals.", required: true, error: "Choose Yes or No" },
        ],
      },
    ],
    declaration: "I will let Goldleaf know straight away of any change to my child's health, allergies or medication.",
    signature: true,
  },
  about: {
    key: "about",
    version,
    number: 4,
    title: "All About Me",
    summary: "Help us get to know your child before the first session.",
    intro: "This helps me get to know your child before we meet, so they feel at home from the very first session. Write as much or as little as you like.",
    optional: false,
    sections: [
      {
        id: "family",
        title: "My family",
        fields: [
          about("family", "People I live with, brothers and sisters, pets (and their names)"),
          about("languages", "Languages spoken at home"),
        ],
      },
      {
        id: "talking",
        title: "Talking and understanding",
        fields: [
          about("words", "Words or phrases I use, and what they mean (including my own special words)"),
          about("needs", "How I let you know I need something, or I'm upset"),
        ],
      },
      {
        id: "loves",
        title: "Things I love",
        fields: [
          about("favourites", "Favourite toys, games, songs, books, programmes and things to do"),
          about("dislikes", "Things I don't like"),
        ],
      },
      {
        id: "day",
        title: "My day",
        fields: [
          about("routine", "My usual routine (naps, mealtimes, anything I do at the same time each day)"),
          about("comforters", "Comforters (a toy, blanket or dummy) and what helps me settle"),
          about("worries", "Worries or fears (e.g. loud noises, dogs, being left)"),
        ],
      },
      {
        id: "learning",
        title: "Learning",
        fields: [
          about("canDo", "Things I can already do (e.g. counting, colours, letters, drawing, dressing myself)"),
          { id: "agree", kind: "tick", label: "I agree to Goldleaf using the support and health needs I give here to teach and care for my child, as the privacy notice explains.", hint: "Optional. Tick this only if you want to tell us about additional needs or support." },
          about("support", "Any additional needs or support (e.g. speech, hearing, sight, SEND, any professionals involved)", { field: "agree", equals: true }),
          about("hopes", "What would you most love your child to get from Goldleaf?"),
        ],
      },
    ],
    notes: ["Please also bring six to ten printed photos to the first session: your child, family, pets, home and favourite toy. We use them in our hello circle to help your child settle and talk."],
    signature: false,
  },
  photos: {
    key: "photos",
    version,
    number: 5,
    title: "Photo & Media Consent",
    summary: "Say Yes or No to each use of photos and short videos.",
    intro: "Photos help us record your child's learning and share their progress with you. Please tick Yes or No for each use. You can change your mind at any time by letting us know in writing.",
    optional: false,
    sections: [
      {
        id: "uses",
        title: "I give permission for photos or short videos of my child to be:",
        fields: [
          photo("photoRecord", "Taken during sessions to record learning and progress"),
          photo("photoPortal", "Shared with me privately through the parent portal"),
          photo("photoGroup", "Included in group photos shared privately with other Goldleaf families in my child's group"),
          photo("photoDisplay", "Used in learning displays at sessions"),
          photo("photoWebsite", "Used on the Goldleaf website"),
          photo("photoSocial", "Used on Goldleaf social media"),
          photo("photoPrint", "Used in printed marketing (e.g. leaflets and posters)"),
        ],
      },
    ],
    notesTitle: "Our promise",
    notes: [
      "We never publish your child's full name, or any detail that shows where they live, with a photo.",
      "Photos are stored securely and are only taken on Goldleaf devices.",
      "We ask parents not to share photos of other children taken at Goldleaf without their parents' permission.",
    ],
    signature: true,
  },
  faith: {
    key: "faith",
    version,
    number: 6,
    title: "Faith Moment Opt-in",
    summary: "Choose whether your child joins the Faith Moment.",
    intro: "Goldleaf is a Christian-run business, and sessions are faith-neutral by default. Families can choose for their child to join a short Faith Moment during each session, with a Bible story, an action and a prayer. Children who don't take part enjoy a kindness activity at the same time, so no one is left out.",
    optional: true,
    sections: [
      {
        id: "faith",
        title: "Faith Moment",
        fields: [
          { id: "faithMoment", kind: "yesno", label: "I would like my child to take part in the Faith Moment each session.", required: true, error: "Choose Yes or No" },
        ],
      },
    ],
    notes: ["Only return this form if you would like your child to take part. You can withdraw at any time by letting us know in writing.", "By choosing Yes, you agree to Goldleaf keeping a record of that choice."],
    signature: true,
  },
};

export function signatureConfirmation(form: FormDefinition): string | null {
  return form.confirmation ?? null;
}

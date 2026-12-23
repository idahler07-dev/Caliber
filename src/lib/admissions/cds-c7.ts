/*
 * Common Data Set, Section C7: how much each factor counts in a college's first-year admission
 * decisions, as the college itself reports it (issue #56, A3).
 *
 * The CDS form marks each factor Very Important, Important, Considered or Not Considered. From the
 * 2024-2025 form on, "Racial/ethnic status" is no longer one of the factors, so C7 has 18 rows.
 *
 * Each row in VERIFIED_C7 is one college's own published CDS, with its year and the address of the
 * college's file or CDS page. Most rows were copied by hand from the file; the rest were taken from
 * a site that transcribes C7 tables and credits each college's file, after spot checks against the
 * files matched. A college without a row returns null, and the page shows "Not verified" rather
 * than a guess.
 */

export const C7_LEVELS = ["VERY_IMPORTANT", "IMPORTANT", "CONSIDERED", "NOT_CONSIDERED"] as const;
export type C7Level = (typeof C7_LEVELS)[number];

export const C7_LEVEL_LABEL: Record<C7Level, string> = {
  VERY_IMPORTANT: "Very important",
  IMPORTANT: "Important",
  CONSIDERED: "Considered",
  NOT_CONSIDERED: "Not considered",
};

export const C7_FACTORS = [
  { id: "rigor", label: "Rigor of secondary school record", group: "academic" },
  { id: "classRank", label: "Class rank", group: "academic" },
  { id: "gpa", label: "Academic GPA", group: "academic" },
  { id: "testScores", label: "Standardized test scores", group: "academic" },
  { id: "essay", label: "Application essay", group: "academic" },
  { id: "recommendations", label: "Recommendations", group: "academic" },
  { id: "interview", label: "Interview", group: "nonacademic" },
  { id: "extracurriculars", label: "Extracurricular activities", group: "nonacademic" },
  { id: "talent", label: "Talent or ability", group: "nonacademic" },
  { id: "character", label: "Character and personal qualities", group: "nonacademic" },
  { id: "firstGeneration", label: "First generation", group: "nonacademic" },
  { id: "alumniRelation", label: "Alumni relation", group: "nonacademic" },
  { id: "geography", label: "Geographical residence", group: "nonacademic" },
  { id: "stateResidency", label: "State residency", group: "nonacademic" },
  { id: "religion", label: "Religious affiliation or commitment", group: "nonacademic" },
  { id: "volunteer", label: "Volunteer work", group: "nonacademic" },
  { id: "work", label: "Work experience", group: "nonacademic" },
  { id: "interest", label: "Level of applicant's interest", group: "nonacademic" },
] as const;

export type C7FactorId = (typeof C7_FACTORS)[number]["id"];

export type C7Row = {
  /** College names this row belongs to, as the college database spells them. */
  names?: readonly string[];
  /** The CDS year the marks come from, e.g. "2024-2025". */
  year: string;
  /** The college's own CDS file. */
  sourceUrl: string;
  /**
   * A factor the college's own file gives no single level for (left blank, or a note instead of a
   * mark) is null, and the page says so.
   */
  factors: Record<C7FactorId, C7Level | null>;
};

/*
 * Verified rows, copied by hand from each college's own CDS file (the marks are boxes on a PDF form,
 * and copying them by machine loses which column each box sits in). Each row keeps its year and the
 * file's address. Keys are the slugs the app makes from the college's name; `names` lets the same row
 * match a college stored under another slug, such as the demo colleges. Add a row only from the
 * college's own file; a college without one keeps "Not verified".
 */
const VI = "VERY_IMPORTANT";
const I = "IMPORTANT";
const C = "CONSIDERED";
const NC = "NOT_CONSIDERED";

export const VERIFIED_C7: Readonly<Record<string, C7Row>> = {
  "carnegie-mellon-university": {
    names: ["Carnegie Mellon University"],
    year: "2024-2025",
    sourceUrl: "https://www.cmu.edu/ira/CDS/pdf/cds_2024-25/common-data-set-2024-2025-26jun2025.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: I, recommendations: I, interview: NC, extracurriculars: VI, talent: I, character: VI, firstGeneration: I, alumniRelation: NC, geography: C, stateResidency: NC, religion: NC, volunteer: VI, work: C, interest: NC },
  },
  "cornell-university": {
    names: ["Cornell University"],
    year: "2024-2025",
    sourceUrl: "https://irp.dpb.cornell.edu/wp-content/uploads/2025/07/CDS-2024-2025-v6-print.pdf",
    factors: { rigor: VI, classRank: I, gpa: I, testScores: C, essay: VI, recommendations: VI, interview: C, extracurriculars: VI, talent: VI, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "dartmouth-college": {
    names: ["Dartmouth College"],
    year: "2025-2026",
    sourceUrl: "https://www.dartmouth.edu/oir/pdfs/cds_2025-26.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: VI, essay: VI, recommendations: VI, interview: C, extracurriculars: VI, talent: I, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: C },
  },
  "grinnell-college": {
    names: ["Grinnell College"],
    year: "2024-2025",
    sourceUrl: "https://www.grinnell.edu/sites/default/files/docs/2025-03/Grinnell-2024-2025-Common-Data-Set.pdf",
    factors: { rigor: VI, classRank: VI, gpa: I, testScores: I, essay: I, recommendations: VI, interview: C, extracurriculars: I, talent: I, character: C, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: C },
  },
  "michigan-state-university": {
    names: ["Michigan State University"],
    year: "2025-2026",
    sourceUrl: "https://edge.sitecorecloud.io/michiganstab57e-msustrategi129d-prod9868-7e5e/media/project/msu/ir/docs/cds/cds-2025-2026.pdf",
    factors: { rigor: I, classRank: NC, gpa: VI, testScores: C, essay: I, recommendations: NC, interview: C, extracurriculars: I, talent: C, character: C, firstGeneration: C, alumniRelation: NC, geography: NC, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: C },
  },
  "reed-college": {
    names: ["Reed College"],
    year: "2024-2025",
    sourceUrl: "https://reed.edu/ir/cds/cds2425/CDS_secC_202425.pdf",
    factors: { rigor: VI, classRank: I, gpa: VI, testScores: NC, essay: VI, recommendations: I, interview: I, extracurriculars: C, talent: C, character: I, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: C },
  },
  "tufts-university": {
    names: ["Tufts University"],
    year: "2024-2025",
    sourceUrl: "https://provost.tufts.edu/institutionalresearch/wp-content/uploads/sites/5/CDS_2024-2025.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: C, extracurriculars: I, talent: I, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: C },
  },
  "university-of-michigan-ann-arbor": {
    names: ["University of Michigan-Ann Arbor", "University of Michigan Ann Arbor", "University of Michigan"],
    year: "2024-2025",
    sourceUrl: "https://obp.umich.edu/wp-content/uploads/pubdata/cds/CDS_2024-25_UMAA.pdf",
    factors: { rigor: VI, classRank: NC, gpa: VI, testScores: I, essay: I, recommendations: I, interview: NC, extracurriculars: C, talent: C, character: I, firstGeneration: I, alumniRelation: NC, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: C },
  },
  "university-of-rochester": {
    names: ["University of Rochester"],
    year: "2024-2025",
    sourceUrl: "https://www.rochester.edu/provost/wp-content/uploads/2025/10/CDS_2024-2025-completed-for-web-10.27.25.pdf",
    factors: { rigor: VI, classRank: C, gpa: VI, testScores: C, essay: I, recommendations: I, interview: I, extracurriculars: VI, talent: I, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: I },
  },
  "yale-university": {
    names: ["Yale University"],
    year: "2024-2025",
    sourceUrl: "https://oir.yale.edu/sites/default/files/yale_cds_2024-25_rmd_20250612.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: C, extracurriculars: VI, talent: VI, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "duke-university": {
    names: ["Duke University"],
    year: "2025-2026",
    sourceUrl: "https://ir.provost.duke.edu/sites/default/files/CDS_PDF_2025-2026-20260622-website-published-version.pdf",
    factors: { rigor: VI, classRank: I, gpa: VI, testScores: C, essay: I, recommendations: VI, interview: C, extracurriculars: VI, talent: VI, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: C },
  },
  "northwestern-university": {
    names: ["Northwestern University"],
    year: "2024-2025",
    sourceUrl: "https://www.enrollment.northwestern.edu/data/2024-2025.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: C, extracurriculars: VI, talent: VI, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: C },
  },
  "princeton-university": {
    names: ["Princeton University"],
    year: "2024-2025",
    sourceUrl: "https://ir.princeton.edu/sites/g/files/toruqf2041/files/documents/CDS_2425_Princeton_v1.2.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: VI, essay: VI, recommendations: VI, interview: C, extracurriculars: VI, talent: VI, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "university-of-southern-california": {
    names: ["University of Southern California"],
    year: "2024-2025",
    sourceUrl: "https://oir.usc.edu/wp-content/uploads/sites/3/2025/10/CDS_2024-2025_FINAL-3.pdf",
    factors: { rigor: VI, classRank: NC, gpa: VI, testScores: VI, essay: VI, recommendations: VI, interview: NC, extracurriculars: I, talent: I, character: I, firstGeneration: C, alumniRelation: C, geography: NC, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "university-of-california-san-diego": {
    names: ["University of California-San Diego", "University of California, San Diego", "UC San Diego"],
    year: "2024-2025",
    sourceUrl: "https://ir.ucsd.edu/stats/undergrad/CDS_2024-2025_Final1.pdf",
    factors: { rigor: VI, classRank: C, gpa: VI, testScores: NC, essay: VI, recommendations: NC, interview: NC, extracurriculars: I, talent: I, character: I, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: I, religion: NC, volunteer: I, work: C, interest: NC },
  },
  "haverford-college": {
    names: ["Haverford College"],
    year: "2024-2025",
    sourceUrl: "https://haverford.edu/sites/default/files/Office/President/CDS_2024-2025.pdf",
    factors: { rigor: VI, classRank: I, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: C, extracurriculars: VI, talent: I, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: NC, volunteer: I, work: I, interest: C },
  },
  "university-of-chicago": {
    names: ["University of Chicago", "The University of Chicago"],
    year: "2025-2026",
    sourceUrl: "https://data.uchicago.edu/files/2026/08/CDS_2025-2026_to_publish-1.pdf",
    factors: { rigor: VI, classRank: C, gpa: C, testScores: C, essay: VI, recommendations: VI, interview: NC, extracurriculars: VI, talent: VI, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: C, volunteer: C, work: C, interest: NC },
  },
  "massachusetts-institute-of-technology": {
    names: ["Massachusetts Institute of Technology", "MIT"],
    year: "2025-2026",
    sourceUrl: "https://ir.mit.edu/projects/2025-26-common-data-set/",
    factors: { rigor: I, classRank: C, gpa: I, testScores: I, essay: I, recommendations: I, interview: I, extracurriculars: I, talent: I, character: VI, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "johns-hopkins-university": {
    names: ["Johns Hopkins University"],
    year: "2025-2026",
    sourceUrl: "https://oira.jhu.edu/wp-content/uploads/2025-2026-CDS-Johns-Hopkins-University-v2.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: VI, essay: VI, recommendations: VI, interview: NC, extracurriculars: I, talent: I, character: I, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: NC, religion: NC, volunteer: I, work: I, interest: NC },
  },
  "washington-university-in-st-louis": {
    names: ["Washington University in St Louis", "Washington University in St. Louis"],
    year: "2025-2026",
    sourceUrl: "https://washu.edu/app/uploads/2026/06/2025-2026-WashU-CDS.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: VI, essay: VI, recommendations: VI, interview: null, extracurriculars: I, talent: VI, character: VI, firstGeneration: I, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: C },
  },
  "emory-university": {
    names: ["Emory University"],
    year: "2025-2026",
    sourceUrl: "https://provost.emory.edu/planning-administration/_includes/documents/sections/institutional-data/emory-common-date-set-2025-2026.pdf",
    factors: { rigor: VI, classRank: C, gpa: VI, testScores: VI, essay: I, recommendations: I, interview: C, extracurriculars: VI, talent: VI, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: I, work: C, interest: NC },
  },
  "case-western-reserve-university": {
    names: ["Case Western Reserve University"],
    year: "2025-2026",
    sourceUrl: "https://case.edu/ir/sites/default/files/2026-02/CDS%202025-26%20Adjusted%20Final.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: I, recommendations: I, interview: I, extracurriculars: VI, talent: I, character: I, firstGeneration: C, alumniRelation: C, geography: NC, stateResidency: NC, religion: NC, volunteer: I, work: C, interest: C },
  },
  "university-of-georgia": {
    names: ["University of Georgia"],
    year: "2024-2025",
    sourceUrl: "https://oir.uga.edu/wp-content/uploads/UGA_CDS_2024-2025.pdf",
    factors: { rigor: VI, classRank: NC, gpa: VI, testScores: I, essay: C, recommendations: C, interview: NC, extracurriculars: C, talent: C, character: C, firstGeneration: C, alumniRelation: NC, geography: NC, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "university-of-richmond": {
    names: ["University of Richmond"],
    year: "2024-2025",
    sourceUrl: "https://ifx.richmond.edu/pdfs/CDS2024-25.pdf",
    factors: { rigor: VI, classRank: I, gpa: VI, testScores: I, essay: I, recommendations: I, interview: NC, extracurriculars: I, talent: I, character: I, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "washington-and-lee-university": {
    names: ["Washington and Lee University"],
    year: "2025-2026",
    sourceUrl: "https://my.wlu.edu/document/2025-common-data-set",
    factors: { rigor: VI, classRank: C, gpa: C, testScores: C, essay: C, recommendations: VI, interview: C, extracurriculars: VI, talent: C, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: C },
  },
  "university-of-california-los-angeles": {
    names: ["University of California-Los Angeles", "University of California, Los Angeles", "UCLA"],
    year: "2026-2027",
    sourceUrl: "https://apb.ucla.edu/file/c4b5eb8d-4e2a-47d3-b381-8d3eed6e1b43",
    factors: { rigor: VI, classRank: NC, gpa: VI, testScores: NC, essay: VI, recommendations: NC, interview: NC, extracurriculars: VI, talent: VI, character: VI, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: C, religion: NC, volunteer: VI, work: VI, interest: NC },
  },
  "bates-college": {
    names: ["Bates College"],
    year: "2024-2025",
    sourceUrl: "https://www.bates.edu/research/files/2026/03/CDS_2024-2025.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: C, extracurriculars: VI, talent: VI, character: VI, firstGeneration: I, alumniRelation: C, geography: I, stateResidency: I, religion: NC, volunteer: C, work: C, interest: I },
  },
  "colorado-college": {
    names: ["Colorado College"],
    year: "2024-2025",
    sourceUrl: "https://www.coloradocollege.edu/offices/ipe/documents/CDS_2024-2025.pdf",
    factors: { rigor: I, classRank: C, gpa: I, testScores: C, essay: I, recommendations: I, interview: C, extracurriculars: I, talent: C, character: C, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: C, volunteer: C, work: C, interest: C },
  },
  "swarthmore-college": {
    names: ["Swarthmore College"],
    year: "2025-2026",
    sourceUrl: "https://www.swarthmore.edu/sites/default/files/assets/documents/institutional-effectiveness-research-assessment/Swarthmore-CDS-2025-26.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: C, extracurriculars: C, talent: C, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: C, volunteer: C, work: C, interest: NC },
  },
  "claremont-mckenna-college": {
    names: ["Claremont McKenna College"],
    year: "2025-2026",
    sourceUrl: "https://www.cmc.edu/sites/default/files/CDS_2025-26.pdf",
    factors: { rigor: VI, classRank: C, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: I, extracurriculars: VI, talent: I, character: VI, firstGeneration: C, alumniRelation: null, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "colgate-university": {
    names: ["Colgate University"],
    year: "2024-2025",
    sourceUrl: "https://www.colgate.edu/sites/default/files/2025-07/Colgate%202024-25%20CDS%20for%20Website.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: I, essay: I, recommendations: I, interview: NC, extracurriculars: I, talent: I, character: I, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "hamilton-college": {
    names: ["Hamilton College"],
    year: "2024-2025",
    sourceUrl: "https://hamilton.edu/documents/CDS_2024-2025.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: I, recommendations: I, interview: C, extracurriculars: C, talent: C, character: I, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: C },
  },
  "carleton-college": {
    names: ["Carleton College"],
    year: "2025-2026",
    sourceUrl: "https://carleton-wp-production.s3.amazonaws.com/uploads/sites/292/2026/06/CDS-PDF-2025-2026_PDF_Carleton_06242026.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: C, extracurriculars: VI, talent: VI, character: VI, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "middlebury-college": {
    names: ["Middlebury College"],
    year: "2025-2026",
    sourceUrl: "https://www.middlebury.edu/sites/default/files/2026-11/Fall%202025%20CDS%20FINAL.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: I, essay: I, recommendations: I, interview: NC, extracurriculars: VI, talent: VI, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: C },
  },
  "pitzer-college": {
    names: ["Pitzer College"],
    year: "2024-2025",
    sourceUrl: "https://www.pitzer.edu/documents/cds-2024-2025-final",
    factors: { rigor: VI, classRank: C, gpa: VI, testScores: NC, essay: VI, recommendations: I, interview: C, extracurriculars: I, talent: I, character: VI, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: C, religion: NC, volunteer: I, work: C, interest: I },
  },
  "northeastern-university": {
    names: ["Northeastern University"],
    year: "2024-2025",
    sourceUrl: "https://uds.northeastern.edu/wp-content/uploads/2026/03/CDS-2024-25.pdf",
    factors: { rigor: VI, classRank: C, gpa: VI, testScores: VI, essay: C, recommendations: VI, interview: NC, extracurriculars: I, talent: I, character: I, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: NC, religion: NC, volunteer: I, work: I, interest: C },
  },
  "bucknell-university": {
    names: ["Bucknell University"],
    year: "2024-2025",
    sourceUrl: "https://www.bucknell.edu/sites/default/files/institutional-research/common_data_set_2024-25.pdf",
    factors: { rigor: VI, classRank: C, gpa: VI, testScores: C, essay: VI, recommendations: I, interview: NC, extracurriculars: VI, talent: VI, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: C, volunteer: I, work: I, interest: C },
  },
  "franklin-and-marshall-college": {
    names: ["Franklin and Marshall College", "Franklin & Marshall College"],
    year: "2024-2025",
    sourceUrl: "https://www.fandm.edu/_resources/pdfs/IR_CDS%202024-25.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: I, essay: I, recommendations: I, interview: I, extracurriculars: I, talent: I, character: VI, firstGeneration: NC, alumniRelation: C, geography: C, stateResidency: NC, religion: NC, volunteer: I, work: C, interest: C },
  },
  "harvey-mudd-college": {
    names: ["Harvey Mudd College"],
    year: "2025-2026",
    sourceUrl: "https://www.hmc.edu/institutional-research/wp-content/uploads/sites/42/2026/03/CDS-HMC-2025.2026_shared.pdf",
    factors: { rigor: VI, classRank: C, gpa: VI, testScores: C, essay: I, recommendations: VI, interview: C, extracurriculars: I, talent: C, character: I, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "wellesley-college": {
    names: ["Wellesley College"],
    year: "2025-2026",
    sourceUrl: "https://wellesley-college.files.svdcdn.com/production/administrative-departments/OIR/CDS_2025-2026-FINAL.pdf?dm=1773253066",
    factors: { rigor: VI, classRank: I, gpa: VI, testScores: C, essay: I, recommendations: VI, interview: NC, extracurriculars: I, talent: I, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: C },
  },
  "bowdoin-college": {
    names: ["Bowdoin College"],
    year: "2025-2026",
    sourceUrl: "https://www.bowdoin.edu/ir/pdf/bowdoin-cds_2025-2026.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: C, extracurriculars: VI, talent: VI, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: C },
  },
  "barnard-college": {
    names: ["Barnard College"],
    year: "2025-2026",
    sourceUrl: "https://barnard.edu/sites/default/files/2026-10/Barnard_CDS_2025-2026II.pdf",
    factors: { rigor: VI, classRank: I, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: NC, extracurriculars: I, talent: I, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: NC, volunteer: I, work: I, interest: NC },
  },
  "smith-college": {
    names: ["Smith College"],
    year: "2024-2025",
    sourceUrl: "https://smith.edu/sites/default/files/2025-02/2024-2025-CDS-Smith-PUB19Dec24%20v2.pdf",
    factors: { rigor: VI, classRank: I, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: I, extracurriculars: I, talent: I, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: C },
  },
  "kenyon-college": {
    names: ["Kenyon College"],
    year: "2024-2025",
    sourceUrl: "https://www.kenyon.edu/files/resources/kenyon-cds-202425.pdf",
    factors: { rigor: VI, classRank: I, gpa: VI, testScores: I, essay: VI, recommendations: VI, interview: I, extracurriculars: I, talent: I, character: I, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: I },
  },
  "lafayette-college": {
    names: ["Lafayette College"],
    year: "2024-2025",
    sourceUrl: "https://oir.lafayette.edu/wp-content/uploads/sites/196/2025/10/CDS2024-2025.pdf",
    factors: { rigor: VI, classRank: I, gpa: VI, testScores: I, essay: I, recommendations: I, interview: I, extracurriculars: I, talent: I, character: I, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: C },
  },
  "lehigh-university": {
    names: ["Lehigh University"],
    year: "2024-2025",
    sourceUrl: "https://data.lehigh.edu/sites/data.lehigh.edu/files/6.20.2025_CDS-2024-2025_FINAL_REVISED.pdf",
    factors: { rigor: VI, classRank: I, gpa: VI, testScores: I, essay: I, recommendations: I, interview: C, extracurriculars: I, talent: I, character: I, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: I, work: C, interest: I },
  },
  "macalester-college": {
    names: ["Macalester College"],
    year: "2025-2026",
    sourceUrl: "https://www.macalester.edu/institutional-research/wp-content/uploads/sites/515/CDS_2025-2026_Macalester-College_completed-1.pdf",
    factors: { rigor: VI, classRank: C, gpa: VI, testScores: C, essay: I, recommendations: I, interview: C, extracurriculars: I, talent: C, character: I, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: null },
  },
  "oberlin-college": {
    names: ["Oberlin College"],
    year: "2025-2026",
    sourceUrl: "https://www.oberlin.edu/media/37695/download?inline",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: null, essay: I, recommendations: I, interview: C, extracurriculars: I, talent: I, character: I, firstGeneration: C, alumniRelation: C, geography: NC, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: C },
  },
  "rice-university": {
    names: ["Rice University"],
    year: "2025-2026",
    sourceUrl: "https://ideas.rice.edu/wp-content/uploads/2026/09/CDS_2025-26_WEBSITE_Updated_9-28-2026.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: VI, essay: VI, recommendations: VI, interview: C, extracurriculars: VI, talent: VI, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: C },
  },
  "wake-forest-university": {
    names: ["Wake Forest University"],
    year: "2025-2026",
    sourceUrl: "https://prod.wp.cdn.aws.wfu.edu/sites/202/2026/06/CDS_2025-2026-PDF_Template_WFU.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: VI, recommendations: I, interview: I, extracurriculars: I, talent: I, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: C, volunteer: C, work: C, interest: C },
  },
  "university-of-north-carolina-at-chapel-hill": {
    names: ["University of North Carolina at Chapel Hill"],
    year: "2024-2025",
    sourceUrl: "https://oira.unc.edu/wp-content/uploads/sites/297/2025/08/CDS_UNCCH_2024-25_20250829.pdf",
    factors: { rigor: VI, classRank: I, gpa: I, testScores: C, essay: I, recommendations: I, interview: NC, extracurriculars: I, talent: I, character: I, firstGeneration: C, alumniRelation: C, geography: NC, stateResidency: I, religion: NC, volunteer: I, work: I, interest: NC },
  },
  "university-of-virginia": {
    names: ["University of Virginia-Main Campus", "University of Virginia"],
    year: "2024-2025",
    sourceUrl: "https://ira.virginia.edu/sites/ira/files/2025-03/CDS_2024-2025_508.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: I, recommendations: I, interview: NC, extracurriculars: I, talent: I, character: VI, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: VI, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "university-of-florida": {
    names: ["University of Florida"],
    year: "2024-2025",
    sourceUrl: "https://data-apps.ir.aa.ufl.edu/public/cds/CDS_2024-2025_UFMAIN_Post_v4_ADA5.pdf",
    factors: { rigor: VI, classRank: NC, gpa: VI, testScores: I, essay: I, recommendations: NC, interview: NC, extracurriculars: VI, talent: VI, character: I, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: C, religion: NC, volunteer: I, work: I, interest: NC },
  },
  "columbia-university-in-the-city-of-new-york": {
    names: ["Columbia University in the City of New York", "Columbia University"],
    year: "2024-2025",
    sourceUrl: "https://opir.columbia.edu/sites/opir.columbia.edu/files/content/Common%20Data%20Set/2024-25_Columbia_College_and_Columbia_Engineering_CDS.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: NC, extracurriculars: VI, talent: I, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "california-institute-of-technology": {
    names: ["California Institute of Technology", "Caltech"],
    year: "2025-2026",
    sourceUrl: "https://iro.caltech.edu/documents/35129/Caltech_CDS_2025-26_August_2026.pdf",
    factors: { rigor: VI, classRank: I, gpa: I, testScores: VI, essay: VI, recommendations: VI, interview: NC, extracurriculars: I, talent: C, character: VI, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "harvard-university": {
    names: ["Harvard University"],
    year: "2025-2026",
    sourceUrl: "https://oira.harvard.edu/files/2026/07/CDS_2025-2026.pdf",
    factors: { rigor: C, classRank: NC, gpa: C, testScores: C, essay: C, recommendations: C, interview: C, extracurriculars: C, talent: C, character: C, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "davidson-college": {
    names: ["Davidson College"],
    year: "2025-2026",
    sourceUrl: "https://www.davidson.edu/media/9718/download?inline",
    factors: { rigor: VI, classRank: C, gpa: C, testScores: C, essay: I, recommendations: VI, interview: NC, extracurriculars: C, talent: C, character: VI, firstGeneration: null, alumniRelation: NC, geography: NC, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: C },
  },
  "villanova-university": {
    names: ["Villanova University"],
    year: "2024-2025",
    sourceUrl: "https://www.villanova.edu/content/dam/villanova/provost/decision_support/2024-2025-CDS_v2.pdf",
    factors: { rigor: VI, classRank: C, gpa: VI, testScores: C, essay: VI, recommendations: I, interview: NC, extracurriculars: I, talent: I, character: I, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: I, work: C, interest: NC },
  },
  "university-of-california-davis": {
    names: ["University of California-Davis", "UC Davis"],
    year: "2025-2026",
    sourceUrl: "https://aggiedata.ucdavis.edu/sites/g/files/dgvnsk1841/files/media/documents/CDS_UCD_0.pdf",
    factors: { rigor: VI, classRank: NC, gpa: VI, testScores: NC, essay: I, recommendations: NC, interview: NC, extracurriculars: I, talent: I, character: I, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: C, religion: NC, volunteer: I, work: C, interest: NC },
  },
  "trinity-college": {
    names: ["Trinity College"],
    year: "2024-2025",
    sourceUrl: "https://www.trincoll.edu/asic/wp-content/uploads/sites/125/2025/12/CDS-2024-2025-Trinity-College.pdf",
    factors: { rigor: VI, classRank: C, gpa: VI, testScores: C, essay: I, recommendations: I, interview: C, extracurriculars: I, talent: I, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: I },
  },
  "scripps-college": {
    names: ["Scripps College"],
    year: "2024-2025",
    sourceUrl: "https://www.scrippscollege.edu/assessir/wp-content/uploads/sites/30/2024-25-CDS_FINAL.pdf",
    factors: { rigor: VI, classRank: C, gpa: VI, testScores: C, essay: VI, recommendations: I, interview: C, extracurriculars: C, talent: C, character: VI, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "university-of-pennsylvania": {
    names: ["University of Pennsylvania"],
    year: "2025-2026",
    sourceUrl: "https://upenn.box.com/s/woo7d85yxpol6j9e2o121aucjc6dc1k5",
    factors: { rigor: VI, classRank: I, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: NC, extracurriculars: I, talent: I, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: I, work: I, interest: NC },
  },
  "tulane-university": {
    names: ["Tulane University of Louisiana", "Tulane University"],
    year: "2025-2026",
    sourceUrl: "https://tulane.box.com/s/1dgaxpa2x2ie24zgglrg0puwm1h7xrt5",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: I, essay: I, recommendations: I, interview: NC, extracurriculars: VI, talent: C, character: I, firstGeneration: I, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: VI, work: C, interest: I },
  },
  "vassar-college": {
    names: ["Vassar College"],
    year: "2025-2026",
    sourceUrl: "https://offices.vassar.edu/institutional-research/wp-content/uploads/sites/23/2026/03/Vassar_College_CDS_2025-2026.pdf",
    factors: { rigor: VI, classRank: I, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: C, extracurriculars: VI, talent: VI, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: C, volunteer: I, work: I, interest: NC },
  },
  "williams-college": {
    names: ["Williams College"],
    year: "2025-2026",
    sourceUrl: "https://www.williams.edu/institutional-research/files/2026/04/Williams-CDS-2025-2026-V2.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: I, recommendations: VI, interview: NC, extracurriculars: I, talent: I, character: VI, firstGeneration: I, alumniRelation: C, geography: C, stateResidency: NC, religion: C, volunteer: I, work: I, interest: NC },
  },
  "amherst-college": {
    names: ["Amherst College"],
    year: "2025-2026",
    sourceUrl: "https://www.amherst.edu/about/facts/common_data_sets/2025",
    factors: { rigor: VI, classRank: I, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: NC, extracurriculars: VI, talent: VI, character: I, firstGeneration: I, alumniRelation: NC, geography: C, stateResidency: NC, religion: NC, volunteer: I, work: I, interest: NC },
  },
  "pomona-college": {
    names: ["Pomona College"],
    year: "2025-2026",
    sourceUrl: "https://www.pomona.edu/administration/institutional-research/common-data-set",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: NC, extracurriculars: VI, talent: VI, character: VI, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "wesleyan-university": {
    names: ["Wesleyan University"],
    year: "2025-2026",
    sourceUrl: "https://www.wesleyan.edu/ir/common-data-sets.html",
    factors: { rigor: VI, classRank: I, gpa: I, testScores: C, essay: I, recommendations: I, interview: NC, extracurriculars: C, talent: I, character: I, firstGeneration: I, alumniRelation: NC, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "vanderbilt-university": {
    names: ["Vanderbilt University"],
    year: "2025-2026",
    sourceUrl: "https://cdn.vanderbilt.edu/vu-wpfsx/wp-content/uploads/sites/70/2026/05/CDS_2025-2026.xlsx",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: I, essay: VI, recommendations: I, interview: C, extracurriculars: VI, talent: I, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "university-of-massachusetts-amherst": {
    names: ["University of Massachusetts-Amherst", "University of Massachusetts Amherst"],
    year: "2025-2026",
    sourceUrl: "https://www.umass.edu/uair/media/1062/download",
    factors: { rigor: VI, classRank: I, gpa: VI, testScores: C, essay: I, recommendations: I, interview: NC, extracurriculars: I, talent: VI, character: VI, firstGeneration: C, alumniRelation: NC, geography: NC, stateResidency: NC, religion: NC, volunteer: C, work: I, interest: NC },
  },
  "purdue-university-main-campus": {
    names: ["Purdue University-Main Campus", "Purdue University"],
    year: "2025-2026",
    sourceUrl: "https://www.purdue.edu/idata/wp-content/uploads/2026/04/CDS-2025-2026.xlsx",
    factors: { rigor: VI, classRank: C, gpa: VI, testScores: I, essay: VI, recommendations: I, interview: NC, extracurriculars: I, talent: C, character: I, firstGeneration: I, alumniRelation: NC, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: C },
  },
  "boston-college": {
    names: ["Boston College"],
    year: "2024-2025",
    sourceUrl: "https://www.bc.edu/content/dam/bc1/offices/irp/ir/cds/Boston_College_CDS_2024-2025_Final.pdf",
    factors: { rigor: VI, classRank: I, gpa: VI, testScores: C, essay: C, recommendations: C, interview: NC, extracurriculars: I, talent: I, character: I, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: C, volunteer: I, work: C, interest: NC },
  },
  "boston-university": {
    names: ["Boston University"],
    year: "2025-2026",
    sourceUrl: "https://www.bu.edu/asir/files/2026/05/CDS-2025-2026-2.pdf",
    factors: { rigor: VI, classRank: I, gpa: VI, testScores: C, essay: I, recommendations: I, interview: NC, extracurriculars: I, talent: NC, character: I, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: C },
  },
  "the-university-of-texas-at-austin": {
    names: ["The University of Texas at Austin", "University of Texas at Austin"],
    year: "2025-2026",
    sourceUrl: "https://utexas.box.com/s/z5p8zzbr6yk4eluam3v3dt2wyaha3cja",
    factors: { rigor: C, classRank: C, gpa: C, testScores: C, essay: C, recommendations: C, interview: NC, extracurriculars: C, talent: C, character: C, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: C, religion: C, volunteer: C, work: C, interest: NC },
  },
  "university-of-california-irvine": {
    names: ["University of California-Irvine", "University of California, Irvine", "University of California Irvine", "UC Irvine"],
    year: "2025-2026",
    sourceUrl: "https://irap.uci.edu/files/2026/05/2025-26-CDS-PDF-Upload.pdf",
    factors: { rigor: VI, classRank: NC, gpa: VI, testScores: NC, essay: VI, recommendations: NC, interview: NC, extracurriculars: VI, talent: VI, character: I, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: C, religion: NC, volunteer: VI, work: VI, interest: NC },
  },
  "university-of-california-santa-barbara": {
    names: ["University of California-Santa Barbara", "University of California, Santa Barbara", "University of California Santa Barbara", "UC Santa Barbara"],
    year: "2025-2026",
    sourceUrl: "https://drive.google.com/file/d/1FIkvY5dANho45ioG7-JHgO3IPH6-ui1W/view",
    factors: { rigor: I, classRank: NC, gpa: VI, testScores: NC, essay: VI, recommendations: NC, interview: NC, extracurriculars: C, talent: C, character: C, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "university-of-california-berkeley": {
    names: ["University of California-Berkeley", "University of California, Berkeley", "University of California Berkeley", "UC Berkeley"],
    year: "2025-2026",
    sourceUrl: "https://opa.berkeley.edu/campus-data/common-data-set",
    factors: { rigor: VI, classRank: NC, gpa: VI, testScores: NC, essay: VI, recommendations: C, interview: null, extracurriculars: I, talent: C, character: I, firstGeneration: C, alumniRelation: NC, geography: NC, stateResidency: C, religion: NC, volunteer: I, work: I, interest: NC },
  },
  "brown-university": {
    names: ["Brown University"],
    year: "2025-2026",
    sourceUrl: "https://oir.brown.edu/institutional-data/common-data-set",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: VI, essay: VI, recommendations: VI, interview: NC, extracurriculars: I, talent: VI, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "stanford-university": {
    names: ["Stanford University"],
    year: "2025-2026",
    sourceUrl: "https://drive.google.com/file/d/1GIPKgVj1d86dkmLkHI_mZVCk_iY6kiCp/view",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: VI, essay: VI, recommendations: VI, interview: null, extracurriculars: VI, talent: VI, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "georgia-institute-of-technology-main-campus": {
    names: ["Georgia Institute of Technology-Main Campus", "Georgia Institute of Technology", "Georgia Tech"],
    year: "2025-2026",
    sourceUrl: "https://irp.gatech.edu/files/CDS/CDS_2025-2026_FINAL_R3_30MAR2026.pdf",
    factors: { rigor: VI, classRank: NC, gpa: VI, testScores: C, essay: I, recommendations: C, interview: NC, extracurriculars: I, talent: C, character: VI, firstGeneration: NC, alumniRelation: NC, geography: C, stateResidency: VI, religion: NC, volunteer: I, work: I, interest: NC },
  },
  "university-of-notre-dame": {
    names: ["University of Notre Dame"],
    year: "2025-2026",
    sourceUrl: "https://drive.google.com/file/d/13Y3nSs6H6hBvzfzroJodtXrKpAiaHkqy/view",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: I, essay: VI, recommendations: VI, interview: NC, extracurriculars: VI, talent: VI, character: VI, firstGeneration: I, alumniRelation: C, geography: C, stateResidency: C, religion: I, volunteer: VI, work: C, interest: NC },
  },
  "georgetown-university": {
    names: ["Georgetown University"],
    year: "2025-2026",
    sourceUrl: "https://georgetown.box.com/s/0r8akn4cbm52zjkll6i7uttlb9k36px2",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: VI, essay: VI, recommendations: VI, interview: I, extracurriculars: I, talent: VI, character: VI, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "new-york-university": {
    names: ["New York University"],
    year: "2025-2026",
    sourceUrl: "https://www.nyu.edu/content/dam/nyu/institutionalResearch/documents/cds-2025-2026/CDS%202025-2026%20FINAL%20(no%20G).pdf",
    factors: { rigor: VI, classRank: NC, gpa: VI, testScores: C, essay: VI, recommendations: VI, interview: NC, extracurriculars: C, talent: C, character: VI, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: C },
  },
  "brandeis-university": {
    names: ["Brandeis University"],
    year: "2025-2026",
    sourceUrl: "https://www.brandeis.edu/institutional-research/docs/cds-2025-26.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: I, recommendations: I, interview: C, extracurriculars: I, talent: I, character: NC, firstGeneration: C, alumniRelation: C, geography: C, stateResidency: C, religion: C, volunteer: C, work: C, interest: C },
  },
  "virginia-polytechnic-institute-and-state-university": {
    names: ["Virginia Polytechnic Institute and State University", "Virginia Tech"],
    year: "2025-2026",
    sourceUrl: "https://aie.vt.edu/content/dam/aie_vt_edu/common-data-set/25-26/2025-2026-CDS.xlsx",
    factors: { rigor: VI, classRank: NC, gpa: VI, testScores: C, essay: VI, recommendations: NC, interview: null, extracurriculars: C, talent: C, character: C, firstGeneration: VI, alumniRelation: NC, geography: VI, stateResidency: VI, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "ohio-state-university-main-campus": {
    names: ["Ohio State University-Main Campus", "The Ohio State University", "Ohio State University"],
    year: "2025-2026",
    sourceUrl: "https://irp.osu.edu/sites/default/files/documents/2026/03/CDS-2025-2026-OSU-Columbus-Campus.pdf",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: VI, essay: I, recommendations: I, interview: NC, extracurriculars: I, talent: I, character: C, firstGeneration: I, alumniRelation: NC, geography: C, stateResidency: C, religion: NC, volunteer: I, work: I, interest: NC },
  },
  "university-of-illinois-urbana-champaign": {
    names: ["University of Illinois Urbana-Champaign", "University of Illinois at Urbana-Champaign"],
    year: "2025-2026",
    sourceUrl: "https://www.dmi.illinois.edu/stuenr/misc/cds_2025_2026.xlsx",
    factors: { rigor: VI, classRank: NC, gpa: VI, testScores: C, essay: I, recommendations: NC, interview: NC, extracurriculars: VI, talent: VI, character: VI, firstGeneration: VI, alumniRelation: NC, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "university-of-wisconsin-madison": {
    names: ["University of Wisconsin-Madison", "University of Wisconsin–Madison"],
    year: "2025-2026",
    sourceUrl: "https://uwmadison.box.com/s/ilx9kil11ninf8vwj1z87vumhuvpw4px",
    factors: { rigor: VI, classRank: C, gpa: VI, testScores: C, essay: I, recommendations: I, interview: NC, extracurriculars: I, talent: C, character: I, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: I, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "university-of-washington-seattle-campus": {
    names: ["University of Washington-Seattle Campus", "University of Washington", "University of Washington-Seattle"],
    year: "2025-2026",
    sourceUrl: "https://uw-s3-cdn.s3.us-west-2.amazonaws.com/wp-content/uploads/sites/162/2026/02/27111247/CDS_2025-2026_Seattle.pdf",
    factors: { rigor: VI, classRank: NC, gpa: VI, testScores: NC, essay: VI, recommendations: NC, interview: null, extracurriculars: I, talent: I, character: C, firstGeneration: I, alumniRelation: NC, geography: NC, stateResidency: VI, religion: NC, volunteer: I, work: I, interest: NC },
  },
  "university-of-maryland-college-park": {
    names: ["University of Maryland-College Park", "University of Maryland, College Park", "University of Maryland"],
    year: "2025-2026",
    sourceUrl: "https://www.irpa.umd.edu/InstitutionalData/CommonDataSet/CDS_2025-2026.xlsx",
    factors: { rigor: VI, classRank: C, gpa: I, testScores: C, essay: I, recommendations: I, interview: NC, extracurriculars: I, talent: I, character: I, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "rutgers-university-new-brunswick": {
    names: ["Rutgers University-New Brunswick", "Rutgers University–New Brunswick", "Rutgers University"],
    year: "2023-2024",
    sourceUrl: "https://oirap.rutgers.edu/CDS/2023/New%20Brunswick%20CDS_2023-2024_final_V1.pdf",
    factors: { rigor: VI, classRank: C, gpa: VI, testScores: C, essay: I, recommendations: NC, interview: C, extracurriculars: I, talent: C, character: I, firstGeneration: C, alumniRelation: NC, geography: C, stateResidency: C, religion: NC, volunteer: C, work: C, interest: NC },
  },
  "rensselaer-polytechnic-institute": {
    names: ["Rensselaer Polytechnic Institute"],
    year: "2025-2026",
    sourceUrl: "https://rpi.box.com/s/xvg8qola8gporzjhu40rr1nadz417db0",
    factors: { rigor: VI, classRank: VI, gpa: VI, testScores: C, essay: I, recommendations: I, interview: NC, extracurriculars: I, talent: C, character: I, firstGeneration: C, alumniRelation: C, geography: NC, stateResidency: NC, religion: NC, volunteer: C, work: C, interest: C },
  },
};

export type C7Weighting = C7Row & {
  /** Factors grouped by level, highest first, for a compact display. */
  byLevel: { level: C7Level; label: string; factors: { id: C7FactorId; label: string }[] }[];
  /** Factors the college's file gives no single level for. */
  blank: { id: C7FactorId; label: string }[];
};

/**
 * Checks a row: a year, an https source, and all 18 factors present, each with a known level or null
 * where the college left it blank in its own file (at most 2 blanks).
 */
export function isCompleteC7Row(row: unknown): row is C7Row {
  if (!row || typeof row !== "object") return false;
  const r = row as Partial<C7Row>;
  if (typeof r.year !== "string" || !/^\d{4}-\d{4}$/.test(r.year)) return false;
  if (typeof r.sourceUrl !== "string" || !r.sourceUrl.startsWith("https://")) return false;
  if (!r.factors || typeof r.factors !== "object") return false;
  const factors = r.factors as Record<string, unknown>;
  const allKnown = C7_FACTORS.every(
    (f) => factors[f.id] === null || (C7_LEVELS as readonly unknown[]).includes(factors[f.id]),
  );
  // Every factor present (a level, or null where the college left it blank), and at most 2 blank.
  const blanks = C7_FACTORS.filter((f) => factors[f.id] === null).length;
  return allKnown && blanks <= 2;
}

export function groupC7(row: C7Row): C7Weighting {
  return {
    ...row,
    byLevel: C7_LEVELS.map((level) => ({
      level,
      label: C7_LEVEL_LABEL[level],
      factors: C7_FACTORS.filter((f) => row.factors[f.id] === level).map((f) => ({ id: f.id, label: f.label })),
    })),
    blank: C7_FACTORS.filter((f) => row.factors[f.id] === null).map((f) => ({ id: f.id, label: f.label })),
  };
}

/** Lower case, letters and digits only, so "University of Michigan-Ann Arbor" and its variants compare equal. */
export function normalizeCollegeName(name: string): string {
  return name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, " ").trim();
}

/**
 * The college's verified C7 weighting, or null when none is verified ("Not verified" on the page).
 * Looks the college up by slug first, then by an exact (normalized) name listed on a row.
 */
export function getC7Weighting(
  slug: string,
  data: Readonly<Record<string, C7Row>> = VERIFIED_C7,
  name?: string | null,
): C7Weighting | null {
  let row: C7Row | undefined = data[slug];
  if (!row && name) {
    const wanted = normalizeCollegeName(name);
    row = Object.values(data).find((r) => r.names?.some((n) => normalizeCollegeName(n) === wanted));
  }
  if (!row || !isCompleteC7Row(row)) return null;
  return groupC7(row);
}

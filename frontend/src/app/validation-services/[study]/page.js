import { redirect } from "next/navigation";

const studies = [
  ["microbial-retention-studies", "Microbial retention studies", "Microbial Retention Studies.png", ["Confirm sterilizing-grade filters retain microorganisms during filtration.", "Assess microbial barrier efficiency under defined test conditions.", "Establish filter suitability for sterile manufacturing.", "Support regulatory compliance and product safety."]],
  ["product-wetted-filter-integrity", "Product-wetted filter integrity", "Product Wetted Filter Integrity.png", ["Evaluate sterilizing-grade filters after exposure to the actual process fluid.", "Identify potential defects, leaks or membrane damage that may affect filtration performance.", "Use Bubble Point, Diffusion and Pressure Hold Tests, as applicable.", "Ensure reliable filter performance and support sterile manufacturing and regulatory compliance."]],
  ["physicochemical-compatibility", "Physicochemical compatibility", "Physicochemical Compatibility Test.png", ["Evaluate how filter materials interact with your process fluid over time and temperature.", "Check for changes in pH, conductivity, appearance and filter properties.", "Confirm the filter is not degraded by your product.", "Support material selection and reliable filtration performance."]],
  ["extractables-study", "Extractables study", "Extractable Study.png", ["Identify and quantify substances released from filter materials and single-use systems.", "Analyse compounds using advanced techniques such as HPLC and LC-MS.", "Assess material compatibility and potential contamination risks.", "Support pharmaceutical product safety and regulatory compliance."]],
  ["throughput-study", "Throughput study", "Throughput Study1.png", ["Evaluate filtration capacity and performance under defined operating conditions.", "Measure flow rate, filtration time, processed volume and pressure differential.", "Determine filter efficiency, capacity and suitability for specific applications.", "Ensure consistent filtration performance and support process optimization."]],
  ["adsorption-test", "Adsorption test", "Adsorption Test.png", ["Evaluate binding of product components to filter membranes and single-use materials.", "Assess product loss and concentration changes during filtration.", "Determine membrane compatibility and minimize active ingredient loss.", "Ensure product quality, process efficiency and reliable filtration."]],
];

export default async function ValidationStudyPage({ params }) {
  const { study } = await params;
  redirect(`/validation-services#${study}`);
}

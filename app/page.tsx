import { CourtroomExperience } from "@/components/courtroom/CourtroomExperience";
import { sampleCase } from "@/lib/sample-data";

export default function HomePage() {
  return <CourtroomExperience courtCase={sampleCase} />;
}

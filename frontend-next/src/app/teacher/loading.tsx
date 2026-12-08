import UltraLoadingScreen from "@/components/ui/UltraLoadingScreen";

export default function TeacherLoading() {
  return (
    <UltraLoadingScreen
      label="Loading Teacher Portal..."
      sublabel="Synchronizing active classes, attendance roster & quiz submissions"
      fullScreen={false}
    />
  );
}

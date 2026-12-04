import HeroSection from "../components/HeroSection";
import { useParams } from "react-router-dom";
import { useAchievement } from "../hooks/useResources";
import Loading from "../components/Loading";
import Error from "../components/Error";
import DetailContent from "../components/DetailContent";
import { formatDate } from "../lib/utils";

const AchievementPage = () => {
  const { achievementId } = useParams();
  const { data: achievement, loading, error, refresh } = useAchievement(achievementId);

  const breadcrumbs = [
    { label: "Home", href: "/" },
    {
      label: achievement?.title || "Achievements Details",
      href: `/achievements/${achievementId}`,
    },
  ];

  return (
    <>
      <HeroSection
        pageTitle={achievement?.title || "Achievement"}
        imageUrl="/hostel-boys.jpg"
        title="Latest Achievements"
        breadcrumbs={breadcrumbs}
      />

      {error ? (
        <Error error={error} onRetry={refresh} />
      ) : loading ? (
        <Loading title="Achievement Details" />
      ) : (
        <DetailContent
          backTo="/#achievements"
          backLabel="All achievements"
          eyebrow={formatDate(achievement.date)}
          title={achievement.title}
          image={achievement.image}
          description={achievement.description}
          blocks={achievement.blocks}
        />
      )}
    </>
  );
};

export default AchievementPage;

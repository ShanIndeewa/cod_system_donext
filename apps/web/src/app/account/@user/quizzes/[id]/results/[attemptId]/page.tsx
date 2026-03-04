"use client";

import { useGetQuizAttemptResult } from "@/features/studentQuiz/actions/get-quiz-attempt-result.action";
import { useStartNewQuizAttempt } from "@/features/studentQuiz/actions/start-new-quize-attempt.action";
import { QuizSummary } from "@/features/studentQuiz/components/quiz-summary";
import PageContainer from "@/modules/layouts/page-container";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";

export default function QuizResultsPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const quizId = params.id as string;
  const attemptId = params.attemptId as string;

  // Check if user came from "Review Quiz" button
  const showExplanations = searchParams.get("review") === "true";

  const {
    data: attemptResult,
    isLoading,
    error,
  } = useGetQuizAttemptResult(quizId, attemptId);

  const startNewAttemptMutation = useStartNewQuizAttempt();

  const handleRetakeQuiz = () => {
    // Navigate to quiz detail page instead of starting immediately
    router.push(`/account/quizzes/${quizId}`);
  };

  const handleViewQuiz = () => {
    router.push(`/account/quizzes/${quizId}/results/${attemptId}?review=true`);
  };

  const handleBackToQuizzes = () => {
    router.push("/account/quizzes");
  };

  if (isLoading) {
    return (
      <PageContainer>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p>Loading quiz results...</p>
          </div>
        </div>
      </PageContainer>
    );
  }

  if (error || !attemptResult) {
    return (
      <PageContainer>
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 mx-auto text-red-500 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Results not found</h3>
          <p className="text-muted-foreground mb-4">
            Unable to load quiz results. The attempt may not exist or you don't
            have permission to view it.
          </p>
          <Button onClick={handleBackToQuizzes}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Quizzes
          </Button>
        </div>
      </PageContainer>
    );
  }

  // Check if retakes are allowed
  const canRetake =
    attemptResult.quiz.allowRetakes &&
    (!attemptResult.quiz.maxAttempts ||
      attemptResult.attemptNumber < attemptResult.quiz.maxAttempts);

  return (
    <PageContainer>
      <div className="py-6">
        <QuizSummary
          attemptResult={attemptResult}
          onRetakeQuiz={canRetake ? handleRetakeQuiz : undefined}
          onViewQuiz={handleViewQuiz}
          onBackToQuizzes={handleBackToQuizzes}
          allowRetake={canRetake}
          showExplanations={showExplanations}
        />
      </div>
    </PageContainer>
  );
}

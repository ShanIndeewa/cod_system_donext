"use client";

import { useGetQuizById } from "@/features/quiz/actions/get-quiz-by-id";
import { useListQuestionsForQuiz } from "@/features/quizQuestions/actions/list-questions-for-quiz.action";
import { useGetUsersQuizAttempts } from "@/features/studentQuiz/actions/get-users-quiz-attempts.action";
import { useStartNewQuizAttempt } from "@/features/studentQuiz/actions/start-new-quize-attempt.action";
import { useSubmitQuizAttemptWithAnswers } from "@/features/studentQuiz/actions/submit-quize-attempt-with-answers.action";
import PageContainer from "@/modules/layouts/page-container";
import { AppPageShell } from "@/modules/layouts/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {  RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle,
  Clock,
  History,
  Send,
  Target,
  Timer,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface StudentAnswer {
  questionId: string;
  answer: string | number | boolean | Array<string>;
  questionType: string;
}

interface QuizAttempt {
  id: string;
  quizId: string;
  userId: string;
  startedAt: string;
  attemptNumber: number;
}

export default function QuizTakingPage() {
  const params = useParams();
  const router = useRouter();
  const quizId = params.id as string;

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [studentAnswers, setStudentAnswers] = useState<StudentAnswer[]>([]);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [isQuizStarted, setIsQuizStarted] = useState(false);
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreviousAttempts, setShowPreviousAttempts] = useState(false);
  const [currentAttempt, setCurrentAttempt] = useState<QuizAttempt | null>(
    null
  );
  const [startTime, setStartTime] = useState<Date | null>(null);

  // Fetch data
  const { data: quiz, isLoading: isLoadingQuiz } = useGetQuizById(quizId);
  const { data: questionsData, isLoading: isLoadingQuestions } =
    useListQuestionsForQuiz(quizId, { limit: 100 });
  const { data: previousAttempts, isLoading: isLoadingAttempts } =
    useGetUsersQuizAttempts(quizId, { limit: 10 });

  // Mutations
  const startAttemptMutation = useStartNewQuizAttempt();
  const submitAttemptMutation = useSubmitQuizAttemptWithAnswers();

  // Timer effect
  useEffect(() => {
    if (
      isQuizStarted &&
      timeRemaining !== null &&
      timeRemaining > 0 &&
      !isQuizSubmitted
    ) {
      const timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev === null || prev <= 1) {
            // Auto-submit when time runs out
            toast.warning("Time's up! Quiz is being submitted automatically.");
            handleSubmitQuiz();
            return 0;
          }

          // Show warnings at specific time intervals
          if (prev === 300) {
            // 5 minutes
            toast.warning("⚠️ 5 minutes remaining!");
          } else if (prev === 60) {
            // 1 minute
            toast.error("⚠️ 1 minute remaining!");
          } else if (prev === 30) {
            // 30 seconds
            toast.error("⚠️ 30 seconds remaining!");
          }

          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isQuizStarted, timeRemaining, isQuizSubmitted]);

  // Initialize timer when quiz starts
  const handleStartQuiz = async () => {
    try {
      // Start a new quiz attempt
      const attempt = await startAttemptMutation.mutateAsync(quizId);
      setCurrentAttempt(attempt);
      setStartTime(new Date());
      setIsQuizStarted(true);

      if (quiz?.timeLimit) {
        setTimeRemaining(quiz.timeLimit * 60); // Convert minutes to seconds
      }

      toast.success("Quiz started! Good luck!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to start quiz"
      );
    }
  };

  // Format time display
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  // Handle viewing a specific attempt result
  const handleViewAttemptResult = (attemptId: string) => {
    router.push(`/account/quizzes/${quizId}/results/${attemptId}`);
  };

  // Handle answer selection
  const handleAnswerChange = (
    questionId: string,
    answer: string | number | boolean | Array<string>,
    questionType: string
  ) => {
    setStudentAnswers((prev) => {
      const existing = prev.find((a) => a.questionId === questionId);
      if (existing) {
        return prev.map((a) =>
          a.questionId === questionId ? { ...a, answer } : a
        );
      }
      return [...prev, { questionId, answer, questionType }];
    });
  };

  // Get student's answer for a question
  const getStudentAnswer = (questionId: string) => {
    return (
      studentAnswers.find((a) => a.questionId === questionId)?.answer || ""
    );
  };

  // Navigation functions
  const goToNext = () => {
    if (currentQuestionIndex < (questionsData?.data?.length || 0) - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const goToPrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const goToQuestion = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  // Submit quiz
  const handleSubmitQuiz = async () => {
    if (isSubmitting || !currentAttempt) return;

    setIsSubmitting(true);
    try {
      // Prepare answers for submission
      const formattedAnswers = studentAnswers.map((studentAnswer) => ({
        questionId: studentAnswer.questionId,
        answer: studentAnswer.answer,
      }));

      // Debug: Log the formatted answers
      console.log("Submitting answers:", formattedAnswers);
      console.log("Attempt ID:", currentAttempt.id);
      console.log("Quiz ID:", quizId);

      // Validate that we have answers
      if (formattedAnswers.length === 0) {
        toast.error("Please answer at least one question before submitting.");
        return;
      }

      // Validate that answers are not empty
      const validAnswers = formattedAnswers.filter(
        (answer) =>
          answer.answer !== "" &&
          answer.answer !== null &&
          answer.answer !== undefined
      );

      if (validAnswers.length === 0) {
        toast.error("Please provide valid answers before submitting.");
        return;
      }

      // Submit quiz attempt with answers
      const result = await submitAttemptMutation.mutateAsync({
        attemptId: currentAttempt.id,
        quizId: quizId,
        answers: validAnswers,
      });

      setIsQuizSubmitted(true);
      toast.success("Quiz submitted successfully!");

      // Redirect to results page after a delay
      setTimeout(() => {
        router.push(`/account/quizzes/${quizId}/results/${currentAttempt.id}`);
      }, 2000);
    } catch (error) {
      console.error("Submit error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to submit quiz"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingQuiz || isLoadingQuestions || isLoadingAttempts) {
    return (
      <PageContainer>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p>Loading quiz...</p>
          </div>
        </div>
      </PageContainer>
    );
  }

  if (!quiz || !questionsData?.data?.length) {
    return (
      <PageContainer>
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 mx-auto text-red-500 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Quiz not found</h3>
          <p className="text-muted-foreground mb-4">
            This quiz may have been removed or you don't have permission to
            access it.
          </p>
          <Button onClick={() => router.push("/account/quizzes")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Quizzes
          </Button>
        </div>
      </PageContainer>
    );
  }

  const questions = questionsData.data;
  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const answeredQuestions = studentAnswers.length;

  // Quiz completion confirmation
  if (isQuizSubmitted) {
    return (
      <PageContainer>
        <div className="text-center py-12">
          <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-6" />
          <h1 className="text-3xl font-bold mb-4">Quiz Submitted!</h1>
          <p className="text-lg text-muted-foreground mb-6">
            Thank you for completing the quiz. Your answers have been recorded.
          </p>
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 max-w-md mx-auto mb-6">
            <h3 className="font-semibold text-green-800 mb-2">
              Submission Summary
            </h3>
            <div className="space-y-2 text-sm text-green-700">
              <div>
                Questions answered: {answeredQuestions} of {questions.length}
              </div>
              <div>Quiz: {quiz.name}</div>
              <div>Subject: {quiz.subject?.name || "N/A"}</div>
            </div>
          </div>
          <Button onClick={() => router.push("/account/quizzes")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Quizzes
          </Button>
        </div>
      </PageContainer>
    );
  }

  // Quiz start screen
  if (!isQuizStarted) {
    return (
      <PageContainer>
        <div className="max-w-2xl mx-auto">
          <AppPageShell
            title={quiz.name}
            description="Read the instructions carefully before starting"
            actionComponent={
              <Button
                variant="outline"
                onClick={() => router.push("/account/quizzes")}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            }
          />

          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Quiz Instructions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="font-semibold mb-2">Description</h4>
                <p className="text-muted-foreground">
                  {quiz.description ||
                    "Complete this quiz to test your knowledge."}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">Questions</p>
                    <p className="text-sm text-muted-foreground">
                      {questions.length} questions
                    </p>
                  </div>
                </div>

                {quiz.timeLimit && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-100 rounded-lg">
                      <Clock className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-medium">Time Limit</p>
                      <p className="text-sm text-muted-foreground">
                        {quiz.timeLimit} minutes
                      </p>
                    </div>
                  </div>
                )}

                {quiz.passingScore && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Target className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">Passing Score</p>
                      <p className="text-sm text-muted-foreground">
                        {quiz.passingScore}%
                      </p>
                    </div>
                  </div>
                )}

                {quiz.maxAttempts && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <AlertCircle className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium">Attempts</p>
                      <p className="text-sm text-muted-foreground">
                        {quiz.maxAttempts} attempts allowed
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <h4 className="font-semibold text-amber-800 mb-2">
                  Important Notes
                </h4>
                <ul className="text-sm text-amber-700 space-y-1">
                  <li>• Make sure you have a stable internet connection</li>
                  <li>
                    • You can navigate between questions before submitting
                  </li>
                  {quiz.timeLimit && (
                    <li>• The quiz will auto-submit when time runs out</li>
                  )}
                  {!quiz.allowRetakes && (
                    <li>• You can only take this quiz once</li>
                  )}
                  <li>• Save your progress by answering questions as you go</li>
                </ul>
              </div>

              <div className="flex justify-center pt-4">
                {/* Check if user can still take the quiz */}
                {(!quiz?.maxAttempts ||
                  !previousAttempts?.data ||
                  previousAttempts.data.length < quiz.maxAttempts) &&
                (quiz?.allowRetakes || !previousAttempts?.data?.length) ? (
                  <Button size="lg" onClick={handleStartQuiz} className="px-8">
                    {previousAttempts?.data?.length
                      ? "Start New Attempt"
                      : "Start Quiz"}
                    <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
                  </Button>
                ) : (
                  <div className="text-center">
                    <Button size="lg" disabled className="px-8 mb-2">
                      {!quiz?.allowRetakes
                        ? "Quiz Already Completed"
                        : "Maximum Attempts Reached"}
                    </Button>
                    <p className="text-sm text-muted-foreground">
                      {!quiz?.allowRetakes
                        ? "This quiz can only be taken once"
                        : `You have used all ${quiz?.maxAttempts} allowed attempts`}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Previous Attempts Section */}
          {previousAttempts?.data && previousAttempts.data.length > 0 && (
            <Card className="mt-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <History className="w-5 h-5" />
                    Previous Attempts
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setShowPreviousAttempts(!showPreviousAttempts)
                    }
                  >
                    {showPreviousAttempts ? "Hide" : "Show"} (
                    {previousAttempts.data.length})
                  </Button>
                </div>
                <CardDescription>
                  View your previous quiz attempts and results
                </CardDescription>
              </CardHeader>

              {showPreviousAttempts && (
                <CardContent>
                  <div className="space-y-3">
                    {previousAttempts.data.map(
                      (attempt: any, index: number) => (
                        <div
                          key={attempt.id}
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                        >
                          <div className="flex items-center gap-4">
                            <div className="text-center">
                              <div className="text-lg font-semibold text-gray-700">
                                #{attempt.attemptNumber}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Attempt
                              </div>
                            </div>

                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                {attempt.completedAt ? (
                                  <Badge
                                    variant={
                                      attempt.passed ? "default" : "destructive"
                                    }
                                    className="text-xs"
                                  >
                                    {attempt.passed ? "PASSED" : "FAILED"}
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="text-xs">
                                    INCOMPLETE
                                  </Badge>
                                )}

                                {attempt.score !== null && (
                                  <span
                                    className={`text-sm font-medium ${
                                      attempt.passed
                                        ? "text-green-600"
                                        : "text-red-600"
                                    }`}
                                  >
                                    {attempt.score}%
                                  </span>
                                )}
                              </div>

                              <div className="text-sm text-muted-foreground">
                                Started:{" "}
                                {new Date(attempt.startedAt).toLocaleString()}
                                {attempt.completedAt && (
                                  <span className="ml-2">
                                    • Completed:{" "}
                                    {new Date(
                                      attempt.completedAt
                                    ).toLocaleString()}
                                  </span>
                                )}
                              </div>

                              {attempt.timeSpent && (
                                <div className="text-xs text-muted-foreground">
                                  Time taken:{" "}
                                  {Math.floor(attempt.timeSpent / 60)} minutes{" "}
                                  {attempt.timeSpent % 60} seconds
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {attempt.completedAt && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  handleViewAttemptResult(attempt.id)
                                }
                              >
                                <History className="w-4 h-4 mr-2" />
                                View Results
                              </Button>
                            )}
                          </div>
                        </div>
                      )
                    )}
                  </div>

                  {!quiz?.allowRetakes && previousAttempts.data.length > 0 && (
                    <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <p className="text-sm text-amber-700">
                        <AlertCircle className="w-4 h-4 inline mr-1" />
                        This quiz only allows one attempt. You can view your
                        previous results but cannot retake the quiz.
                      </p>
                    </div>
                  )}

                  {quiz?.maxAttempts &&
                    previousAttempts.data.length >= quiz.maxAttempts && (
                      <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-700">
                          <AlertCircle className="w-4 h-4 inline mr-1" />
                          You have reached the maximum number of attempts (
                          {quiz.maxAttempts}) for this quiz.
                        </p>
                      </div>
                    )}
                </CardContent>
              )}
            </Card>
          )}
        </div>
      </PageContainer>
    );
  }

  // Quiz taking interface
  return (
    <PageContainer>
      <div className="space-y-6 w-full max-w-4xl mx-auto">
        {/* Timer Display at Top - Prominent */}
        {timeRemaining !== null && (
          <div
            className={`text-center py-3 rounded-lg border-2 ${
              timeRemaining < 300
                ? "bg-red-50 border-red-200 text-red-800"
                : timeRemaining < 600
                  ? "bg-yellow-50 border-yellow-200 text-yellow-800"
                  : "bg-blue-50 border-blue-200 text-blue-800"
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <Timer
                className={`w-5 h-5 ${
                  timeRemaining < 300
                    ? "text-red-600"
                    : timeRemaining < 600
                      ? "text-yellow-600"
                      : "text-blue-600"
                }`}
              />
              <span className="text-lg font-bold font-mono">
                Time Remaining: {formatTime(timeRemaining)}
              </span>
            </div>
            {timeRemaining < 300 && (
              <p className="text-sm mt-1">
                ⚠️ Less than 5 minutes remaining! Quiz will auto-submit when
                time expires.
              </p>
            )}
          </div>
        )}

        {/* Header with progress and timer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/account/quizzes")}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Exit Quiz
            </Button>
            <div>
              <h1 className="text-xl font-bold">{quiz.name}</h1>
              <p className="text-sm text-muted-foreground">
                Question {currentQuestionIndex + 1} of {questions.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {timeRemaining !== null && (
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4 text-orange-500" />
                <span
                  className={`font-mono text-sm ${timeRemaining < 300 ? "text-red-600 font-bold" : "text-gray-600"}`}
                >
                  {formatTime(timeRemaining)}
                </span>
              </div>
            )}
            <Badge variant="outline">
              {answeredQuestions}/{questions.length} answered
            </Badge>
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Question navigation */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-2">
              {questions.map((question : any, index: any) => (
  <Button
    key={question.id}
    variant={
      index === currentQuestionIndex
        ? "default"
        : studentAnswers.some((a) => a.questionId === question.id)
          ? "outline"
          : "ghost"
    }
    size="sm"
    className={`w-8 h-8 p-0 ${
      studentAnswers.some((a) => a.questionId === question.id)
        ? "bg-green-50 border-green-200 text-green-700"
        : ""
    }`}
    onClick={() => goToQuestion(index)}
  >
    {index + 1}
  </Button>
))}
            </div>
          </CardContent>
        </Card>

        {/* Current Question */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg mb-2">
                  Question {currentQuestionIndex + 1}
                </CardTitle>
                <CardDescription className="text-base leading-relaxed text-gray-800">
                  {currentQuestion.text}
                </CardDescription>

                {/* Question Image */}
                {currentQuestion.mediaUrl && (
                  <div className="mt-4">
                    <img
                      src={currentQuestion.mediaUrl}
                      alt="Question image"
                      className="max-w-full h-auto rounded-lg border border-gray-200 shadow-sm"
                      style={{ maxHeight: "300px" }}
                    />
                  </div>
                )}
              </div>
              <Badge variant="outline">
                {currentQuestion.type?.replace("_", " ") || "Question"}
              </Badge>
            </div>
          </CardHeader>

          <CardContent>
            {/* Multiple Choice */}
            {currentQuestion.type === "multiple_choice" &&
              currentQuestion.options && (
                <RadioGroup
                  value={String(getStudentAnswer(currentQuestion.id)) ?? ""}
                  onValueChange={(value) =>
                    handleAnswerChange(
                      currentQuestion.id,
                      value,
                      currentQuestion.type
                    )
                  }
                >
                  <div className="space-y-3">
                    {Array.isArray(currentQuestion.options) &&
                      currentQuestion.options.map(
                        (option: any, index: number) => {
                          // Handle both string options (legacy) and object options (new format)
                          const optionText =
                            typeof option === "string"
                              ? option
                              : option?.text || "";
                          const optionImage =
                            typeof option === "object"
                              ? option?.imageUrl
                              : null;
                          const optionValue =
                            optionText || `Option ${index + 1}`;

                          return (
                            <div
                              key={index}
                              className="flex items-start space-x-3"
                            >
                              <RadioGroupItem
                                value={optionValue}
                                id={`option-${index}`}
                                className="mt-1"
                              />
                              <Label
                                htmlFor={`option-${index}`}
                                className="flex-1 cursor-pointer p-3 rounded border hover:bg-gray-50 space-y-2"
                              >
                                <div className="flex items-center">
                                  <span className="font-medium mr-2">
                                    {String.fromCharCode(65 + index)}.
                                  </span>
                                  {optionText && <span>{optionText}</span>}
                                  {!optionText && optionImage && (
                                    <span className="text-gray-500 italic">
                                      Image option
                                    </span>
                                  )}
                                </div>
                                {optionImage && (
                                  <div className="mt-2">
                                    <img
                                      src={optionImage}
                                      alt={`Option ${index + 1}`}
                                      className="max-w-full max-h-32 object-contain rounded border"
                                    />
                                  </div>
                                )}
                              </Label>
                            </div>
                          );
                        }
                      )}
                  </div>
                </RadioGroup>
              )}

            {/* True/False */}
            {currentQuestion.type === "true_false" && (
              <RadioGroup
                value={String(getStudentAnswer(currentQuestion.id) ?? "")}
                onValueChange={(value) =>
                  handleAnswerChange(
                    currentQuestion.id,
                    value,
                    currentQuestion.type
                  )
                }
              >
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="True" id="true" />
                    <Label
                      htmlFor="true"
                      className="cursor-pointer p-3 rounded border hover:bg-gray-50 flex-1"
                    >
                      True
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="False" id="false" />
                    <Label
                      htmlFor="false"
                      className="cursor-pointer p-3 rounded border hover:bg-gray-50 flex-1"
                    >
                      False
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            )}

            {/* Short Answer */}
            {currentQuestion.type === "short_answer" && (
              <Input
                placeholder="Enter your answer..."
                value={String(getStudentAnswer(currentQuestion.id)) ?? ""}
                onChange={(e) =>
                  handleAnswerChange(
                    currentQuestion.id,
                    e.target.value,
                    currentQuestion.type
                  )
                }
                className="mt-2"
              />
            )}

            {/* Fill in the Blank */}
            {currentQuestion.type === "fill_in_blank" && (
              <Input
                placeholder="Fill in the blank..."
                value={String(getStudentAnswer(currentQuestion.id)) ?? ""}
                onChange={(e) =>
                  handleAnswerChange(
                    currentQuestion.id,
                    e.target.value,
                    currentQuestion.type
                  )
                }
                className="mt-2"
              />
            )}

            {/* Mathematical */}
            {currentQuestion.type === "mathematical" && (
              <Input
                placeholder="Enter your numerical answer..."
                value={String(getStudentAnswer(currentQuestion.id)) ?? ""}
                onChange={(e) =>
                  handleAnswerChange(
                    currentQuestion.id,
                    e.target.value,
                    currentQuestion.type
                  )
                }
                className="mt-2"
              />
            )}

            {/* Matching */}
            {currentQuestion.type === "matching" && (
              <Textarea
                placeholder="Enter your matching answers (e.g., 1-A, 2-B, 3-C)..."
                value={String(getStudentAnswer(currentQuestion.id)) ?? ""}
                onChange={(e) =>
                  handleAnswerChange(
                    currentQuestion.id,
                    e.target.value,
                    currentQuestion.type
                  )
                }
                className="mt-2"
                rows={4}
              />
            )}
          </CardContent>
        </Card>

        {/* Navigation and Submit */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={goToPrevious}
            disabled={currentQuestionIndex === 0}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>

          <div className="flex items-center gap-2">
            {currentQuestionIndex === questions.length - 1 ? (
              <Button
                onClick={handleSubmitQuiz}
                disabled={isSubmitting}
                className="bg-green-600 hover:bg-green-700"
              >
                {isSubmitting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                ) : (
                  <Send className="w-4 h-4 mr-2" />
                )}
                Submit Quiz
              </Button>
            ) : (
              <Button
                onClick={goToNext}
                disabled={currentQuestionIndex === questions.length - 1}
              >
                Next
                <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
              </Button>
            )}
          </div>
        </div>

        {/* Submit confirmation for early submission */}
        {answeredQuestions === questions.length &&
          currentQuestionIndex < questions.length - 1 && (
            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-800 font-medium">
                      All questions answered!
                    </p>
                    <p className="text-green-600 text-sm">
                      You can submit the quiz now or review your answers.
                    </p>
                  </div>
                  <Button
                    onClick={handleSubmitQuiz}
                    disabled={isSubmitting}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Submit Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
      </div>
    </PageContainer>
  );
}

"use client";

import { useGetAllQuizzes } from "@/features/quiz/actions/get-all-quiz.action";
import PageContainer from "@/modules/layouts/page-container";
import { AppPageShell } from "@/modules/layouts/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BookOpen, Clock, Search, Target, Trophy, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function StudentQuizzesPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");

  // Fetch published quizzes for students
  const { data: quizzesData, isLoading: isLoadingQuizzes } = useGetAllQuizzes({
    search: searchQuery,
    subjectId: selectedSubject === "all" ? "" : selectedSubject,
    difficulty: selectedDifficulty === "all" ? "" : selectedDifficulty,
    limit: 20,
  });

  const handleQuizClick = (quizId: string) => {
    router.push(`/account/quizzes/${quizId}`);
  };

  return (
    <PageContainer>
      <div className="space-y-6 w-full">
        {/* Page Header */}
        <AppPageShell
          title="Available Quizzes"
          description="Browse and take quizzes to test your knowledge"
          actionComponent={
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-blue-50 text-blue-700">
                <Users className="w-3 h-3 mr-1" />
                Student Mode
              </Badge>
            </div>
          }
        />

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    Available Quizzes
                  </p>
                  <p className="text-2xl font-bold">
                    {quizzesData?.data?.length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Trophy className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Completed</p>
                  <p className="text-2xl font-bold">8</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Target className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Average Score</p>
                  <p className="text-2xl font-bold">85%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex gap-4 items-center">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search quizzes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Select
                value={selectedSubject}
                onValueChange={setSelectedSubject}
              >
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by subject" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All subjects</SelectItem>
                  <SelectItem value="math">Mathematics</SelectItem>
                  <SelectItem value="science">Science</SelectItem>
                  <SelectItem value="history">History</SelectItem>
                  <SelectItem value="literature">Literature</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={selectedDifficulty}
                onValueChange={setSelectedDifficulty}
              >
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All difficulties</SelectItem>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Quiz Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoadingQuizzes ? (
            // Loading skeletons
            Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </CardContent>
              </Card>
            ))
          ) : quizzesData?.data?.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                No quizzes available
              </h3>
              <p className="text-muted-foreground">
                Check back later for new quizzes to take.
              </p>
            </div>
          ) : (
            quizzesData?.data
              ?.filter((quiz: any) => quiz.isPublished) // Only show published quizzes
              ?.map((quiz : any) => (
                <Card
                  key={quiz.id}
                  className="cursor-pointer hover:shadow-lg transition-all duration-300 border-l-4 border-l-blue-400 hover:border-l-blue-600"
                  onClick={() => handleQuizClick(quiz.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="line-clamp-2 text-lg">
                          {quiz.name}
                        </CardTitle>
                        <CardDescription className="line-clamp-2 mt-1">
                          {quiz.description ||
                            "Test your knowledge with this quiz"}
                        </CardDescription>
                      </div>
                      <Badge
                        variant="outline"
                        className="bg-green-50 text-green-700 border-green-200"
                      >
                        Available
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="py-3">
                    <div className="space-y-3">
                      {quiz.subject && (
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium text-blue-700">
                            {quiz.subject.name}
                          </span>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        {quiz.timeLimit && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gray-500" />
                            <span className="text-gray-600">
                              {quiz.timeLimit} min
                            </span>
                          </div>
                        )}

                        {quiz.passingScore && (
                          <div className="flex items-center gap-2">
                            <Target className="w-4 h-4 text-amber-500" />
                            <span className="text-gray-600">
                              {quiz.passingScore}% to pass
                            </span>
                          </div>
                        )}
                      </div>

                      {quiz.lesson && (
                        <div className="text-sm text-muted-foreground">
                          <span className="font-medium">Lesson:</span>{" "}
                          {quiz.lesson.name}
                        </div>
                      )}
                    </div>
                  </CardContent>

                  <CardFooter className="pt-3">
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {quiz.maxAttempts
                            ? `${quiz.maxAttempts} attempts`
                            : "Unlimited"}
                        </Badge>
                        {quiz.allowRetakes && (
                          <Badge variant="outline" className="text-xs">
                            Retakes allowed
                          </Badge>
                        )}
                      </div>

                      <Button size="sm" className="ml-auto">
                        Start Quiz
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              ))
          )}
        </div>
      </div>
    </PageContainer>
  );
}

-- CreateTable
CREATE TABLE "PastExam" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "courseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "year" INTEGER,
    "session" TEXT,
    "semester" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PastExam_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PastExamQuestion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "pastExamId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "answer" TEXT,
    "imagePath" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PastExamQuestion_pastExamId_fkey" FOREIGN KEY ("pastExamId") REFERENCES "PastExam" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ExamModePaper" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "courseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "questionIds" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "PastExam_courseId_idx" ON "PastExam"("courseId");

-- CreateIndex
CREATE INDEX "PastExamQuestion_pastExamId_idx" ON "PastExamQuestion"("pastExamId");

-- CreateIndex
CREATE INDEX "PastExamQuestion_pastExamId_number_idx" ON "PastExamQuestion"("pastExamId", "number");

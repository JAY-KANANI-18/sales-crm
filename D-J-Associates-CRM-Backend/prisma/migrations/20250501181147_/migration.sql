-- AlterTable
ALTER TABLE "logs" ADD COLUMN     "taskId" INTEGER;

-- AddForeignKey
ALTER TABLE "logs" ADD CONSTRAINT "logs_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE SET NULL ON UPDATE CASCADE;

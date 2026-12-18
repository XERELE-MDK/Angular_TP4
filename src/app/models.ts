export interface UserData {
  id: string;
  name: string;
  avatar: string;
}

export interface TaskData {
  id: string;
  userId: string;
  title: string;
  summary: string;
  dueDate: string;
}

export interface NewTaskData {
  title: string;
  summary: string;
  date: string;
}

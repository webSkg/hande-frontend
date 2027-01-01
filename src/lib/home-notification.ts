export type Poster = {
  title: string;
  message: string;
  imageUrl: string;
  printed: boolean;
  startsAt: string;
  endsAt: string;
};

export type HomeNotice = Poster | Pick<Poster, "startsAt">;
export type NotificationSetting = Poster & { enabled: boolean };

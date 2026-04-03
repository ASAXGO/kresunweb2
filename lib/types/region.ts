export interface Area {
  id: string;
  name: string | null;
}

export interface Region {
  id: string;
  name: string | null;
  created_at: string;
  areas: Area[];
}

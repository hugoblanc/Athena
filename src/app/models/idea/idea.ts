/** Statut d'une idée en base (athena_api `idea.status`). */
export type IdeaStatus = 'open' | 'planned' | 'in_progress' | 'done' | 'rejected';

/** Statuts clos : l'idée n'est plus votable. */
const CLOSED_IDEA_STATUSES: ReadonlySet<string> = new Set(['done', 'rejected']);

export function isClosed(issue: Issue): boolean {
  return CLOSED_IDEA_STATUSES.has(issue.status ?? '');
}

export const IDEA_STATUS_LABELS: Record<IdeaStatus, string> = {
  open: 'Ouverte',
  planned: 'Prévue',
  in_progress: 'En cours',
  done: 'Terminée',
  rejected: 'Refusée',
};

export interface Issue {
  url?: string;
  repository_url?: string;
  labels_url?: string;
  comments_url?: string;
  events_url?: string;
  html_url?: string;
  id: number;
  node_id?: string;
  number?: number;
  title?: string;
  user?: User;
  labels?: Label[];
  state?: string;
  status?: IdeaStatus;
  locked?: boolean;
  assignee?: null;
  assignees?: any[];
  milestone?: string | null;
  comments: number;
  created_at?: string;
  updated_at?: string;
  closed_at?: null;
  author_association?: string;
  body?: string;
  hasBeenClapped?: boolean;
  hasBeenDownvoted?: boolean;
}

export interface Label {
  id?: number;
  node_id?: string;
  url?: string;
  name?: string;
  color?: string;
  default?: boolean;
  description?: string | null;
}

export interface User {
  login: string;
  id: number;
  node_id: string;
  avatar_url: string;
  gravatar_id: string;
  url: string;
  html_url: string;
  followers_url: string;
  following_url: string;
  gists_url: string;
  starred_url: string;
  subscriptions_url: string;
  organizations_url: string;
  repos_url: string;
  events_url: string;
  received_events_url: string;
  type: string;
  site_admin: boolean;
}



import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IDEA_STATUS_LABELS, isClosed, Issue } from './../../../../models/idea/idea';

/**
 * Liste des idées : ouvertes (votables) en tête, closes (done / rejected)
 * repliées dans une section dépliable, sans boutons de vote. L'ordre de l'API
 * (votes décroissants) est conservé dans chaque groupe.
 */
@Component({
  selector: 'ath-issues-list',
  templateUrl: './issues-list.component.html',
  styleUrls: ['./issues-list.component.scss'],
})
export class IssuesListComponent {

  openIssues: Issue[] = [];
  closedIssues: Issue[] = [];
  showClosed = false;

  @Input() set issues(issues: Issue[]) {
    const all = issues ?? [];
    this.openIssues = all.filter(i => !isClosed(i));
    this.closedIssues = all.filter(i => isClosed(i));
  }
  @Output() claped = new EventEmitter<Issue>();
  @Output() downvoted = new EventEmitter<Issue>();

  statusLabel(issue: Issue): string {
    return IDEA_STATUS_LABELS[issue.status ?? 'open'] ?? IDEA_STATUS_LABELS.open;
  }

  toggleClosed() {
    this.showClosed = !this.showClosed;
  }

  clapIssue(event: any, issue: Issue) {
    event.stopPropagation();
    this.claped.emit(issue);
  }

  downvoteIssue(event: any, issue: Issue) {
    event.stopPropagation();
    this.downvoted.emit(issue);
  }
}

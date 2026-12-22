import { Component, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../core/store';
import { Report } from '../core/models';

@Component({
  selector: 'safety-actions',
  template: ` <div class="actions">
      <button class="danger small" (click)="report.showModal()">Report {{ type() }}</button>
      @if (owner() && !s.user()?.blocked?.includes(owner())) {
        <button class="danger small" (click)="block.showModal()">Block owner</button>
      }
      @if (sent()) {
        <small role="status">Report saved for demo review.</small>
      }
    </div>
    <dialog #report>
      <form
        class="stack"
        (submit)="$event.preventDefault(); submit(reason.value, details.value, report)"
      >
        <h2>Report {{ type() }}</h2>
        <label
          >Reason<select #reason>
            <option>Animal welfare</option>
            <option>Harassment</option>
            <option>Scam</option>
            <option>Misleading records</option>
            <option>Other</option>
          </select></label
        >
        <label>What happened?<textarea maxlength="500" #details></textarea></label>
        <small
          >Only the demo moderator view displays the report. No external support team is notified.</small
        >
        <div class="actions">
          <button class="btn primary">Submit report</button
          ><button type="button" (click)="report.close()">Cancel</button>
        </div>
      </form>
    </dialog>
    <dialog #block>
      <h2>Block this owner?</h2>
      <p>
        This cancels pending requests, closes chats and hides each owner’s dogs from the other. You can
        unblock them in Settings.
      </p>
      <div class="actions">
        <button class="btn" (click)="confirmBlock()">Block owner</button
        ><button (click)="block.close()">Cancel</button>
      </div>
    </dialog>`,
})
export class Safety {
  s = inject(Store);
  router = inject(Router);
  sent = signal(false);
  type = input.required<Report['type']>();
  target = input.required<string>();
  owner = input('');
  submit(reason: string, details: string, modal: HTMLDialogElement) {
    if (
      this.s.change((s) =>
        s.reports.unshift({
          id: crypto.randomUUID(),
          type: this.type(),
          target: this.target(),
          author: s.session,
          reason,
          details,
        }),
      )
    ) {
      this.sent.set(true);
      modal.close();
    }
  }
  confirmBlock() {
    if (this.s.update({ blocked: [...this.s.user()!.blocked, this.owner()] }))
      this.router.navigateByUrl('/settings');
  }
}

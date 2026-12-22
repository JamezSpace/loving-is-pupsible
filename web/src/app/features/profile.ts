import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Store } from '../core/store';
import { activePair, age, canPair, Dog, eligible, visible } from '../core/models';
import { Safety } from '../shared/safety';

@Component({
  imports: [RouterLink, ReactiveFormsModule, Safety],
  styles: [
    `
      .profile {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 5%;
        margin-top: 18px;
        align-items: start;
      }
      .cover {
        width: 100%;
        aspect-ratio: 1;
        object-fit: cover;
        border-radius: 24px;
        margin-bottom: 14px;
      }
      .thumb {
        border: 2px solid var(--pine);
      }
      h1 {
        margin: 12px 0 6px;
      }
      .divider p {
        white-space: pre-wrap;
      }
      @media (max-width: 820px) {
        .profile {
          grid-template-columns: 1fr;
          gap: 24px;
        }
        .cover {
          max-height: 450px;
        }
      }
    `,
  ],
  template: ` <section class="wrap page">
    @if (dog(); as d) {
      <a [routerLink]="own() ? '/my-dogs' : '/discover'">← {{ own() ? 'My dogs' : 'Discover dogs' }}</a>
      <div class="profile">
        <div>
          @if (d.photos.length) {
            <img class="cover" [src]="d.photos[photo()]" [alt]="d.name" />
            @if (d.photos.length > 1) {
              <div class="row">
                @for (p of d.photos; track $index) {
                  <button (click)="photo.set($index)">
                    <img class="thumb" [src]="p" [alt]="'View photo ' + ($index + 1)" />
                  </button>
                }
              </div>
            }
          } @else {
            <div class="empty">No photo yet</div>
          }
        </div>
        <div class="stack">
          <div>
            <span class="tag"
              >{{ own() ? (d.hidden ? 'Hidden' : d.status) + ' · ' : '' }}{{ d.availability }}</span
            >
            <h1>{{ d.name || 'Untitled dog' }}</h1>
            <strong>{{ d.breed }} · {{ d.sex }} · {{ age(d) }}</strong>
            <p>{{ d.city }}, Nigeria · Owner: {{ s.owner(d.owner).name }}</p>
            @if (d.temperament) {
              <p>{{ d.temperament }}</p>
            }
            @if (d.colour) {
              <span>Colour: {{ d.colour }} </span>
            }
            @if (d.weight) {
              <span>Weight: {{ d.weight }} kg</span>
            }
          </div>
          <div class="divider">
            <h2>Health & history</h2>
            <p class="tag">Owner-reported · Unverified</p>
            <p>{{ d.health || 'No health notes shared.' }}</p>
            <p>
              Last vaccination: {{ d.vaccination || 'Not shared' }}<br />Pedigree:
              {{ d.pedigree || 'Not shared' }}<br />Previous litters: {{ d.litters || 'Not shared' }}
            </p>
            <small
              >Maturity {{ d.mature ? 'declared by owner' : 'not declared' }}. Ask a vet to assess
              suitability and breed-specific risks.</small
            >
          </div>
          @if (own()) {
            <div class="actions">
              <a class="btn primary" [routerLink]="['/my-dogs', d.id, 'edit']">Edit profile</a>
              @if (d.status === 'Published') {
                <button class="btn" (click)="pending = 'Draft'; confirm.showModal()">Unpublish</button>
              }
              @if (d.status !== 'Archived') {
                <button class="danger" (click)="pending = 'Archived'; confirm.showModal()">
                  Archive
                </button>
              } @else {
                <button class="btn" (click)="change(d, 'Draft')">Restore draft</button>
              }
            </div>
            <dialog #confirm>
              <h3>{{ pending === 'Draft' ? 'Unpublish' : 'Archive' }} profile?</h3>
              <p>
                This hides the profile and cancels pending requests. Existing conversations stay
                available.
              </p>
              <div class="actions">
                <button class="btn primary" (click)="change(d, pending); confirm.close()">Confirm</button
                ><button (click)="confirm.close()">Cancel</button>
              </div>
            </dialog>
          } @else {
            @if (!eligible(d)) {
              <p class="notice">This dog is not open for breeding requests.</p>
            } @else if (!s.user()) {
              <a class="btn primary" routerLink="/auth/sign-in">Sign in to connect</a>
            } @else if (!s.user()?.consentAt) {
              <a class="btn primary" routerLink="/onboarding">Finish your profile</a>
            } @else if (!s.user()?.verified) {
              <a class="btn" routerLink="/settings">Verify your email to connect</a>
            } @else if (!sources().length) {
              <p class="tint-panel">
                To connect, publish an adult dog of the opposite sex that is open to enquiries.
                <a routerLink="/my-dogs">Manage my dogs</a>
              </p>
            } @else {
              <div class="panel stack">
                <label
                  >Your dog<select #source (change)="selected.set(source.value)">
                    @for (item of sources(); track item.id) {
                      <option [value]="item.id" [selected]="selected() === item.id">
                        {{ item.name }} · {{ item.breed }}
                      </option>
                    }
                  </select></label
                >
                @if (pair(); as c) {
                  <a class="btn primary" [routerLink]="['/connections', c.id]"
                    >View {{ c.status.toLowerCase() }} connection</a
                  >
                } @else {
                  <label
                    >Introduction (optional)<textarea
                      [formControl]="intro"
                      maxlength="500"
                      placeholder="Introduce your dog and ask a question"
                    ></textarea>
                  </label>
                  <small>A request starts a conversation only if the other owner accepts.</small>
                  <button class="btn primary" (click)="request(source.value, d.id)">
                    Request connection
                  </button>
                }
              </div>
            }
            @if (s.user()?.consentAt) {
              <safety-actions type="dog" [target]="d.id" [owner]="d.owner" />
            }
          }
        </div>
      </div>
    } @else {
      <h1>Profile unavailable</h1>
      <a routerLink="/discover">Back to discovery</a>
    }
  </section>`,
})
export class Profile {
  s = inject(Store);
  router = inject(Router);
  id = inject(ActivatedRoute).snapshot.paramMap.get('id')!;
  age = age;
  eligible = eligible;
  selected = signal<string>(history.state?.source ?? '');
  photo = signal(0);
  intro = new FormControl('', { nonNullable: true });
  pending: Dog['status'] = 'Draft';
  own = computed(() => this.s.mine().some((d) => d.id === this.id));
  dog = computed(() => {
    const d = this.s.dog(this.id);
    return d && (this.own() || visible(this.s.state(), d, this.s.user())) ? d : undefined;
  });
  sources = computed(() => this.s.mine().filter((d) => canPair(this.s.state(), d, this.dog()!)));
  pair = computed(() =>
    activePair(
      this.s.threads(),
      this.sources().find((d) => d.id === this.selected())?.id ?? this.sources()[0]?.id,
      this.id,
    ),
  );
  request(source: string, target: string) {
    const id = this.s.request(source, target, this.intro.value.trim());
    if (id) this.router.navigate(['/connections', id]);
  }
  change(d: Dog, status: Dog['status']) {
    this.s.saveDog({ ...d, status });
  }
}

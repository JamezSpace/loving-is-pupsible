import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '../core/store';
import { DogCard } from '../shared/card';
import { Icon } from '../shared/icon';

@Component({
  imports: [RouterLink, DogCard, Icon],
  styleUrl: './landing.css',
  template: ` <section class="hero">
      <div class="wrap hero-inner">
        <div class="pitch">
          <span class="pilot"><i-pup name="pin" />Ibadan, Nigeria</span>
          <h1>Find the right<br /><em>match</em> for your dog.</h1>
          <p>
            Explore potential breeding partners nearby, review health details and connect with local dog
            owners.
          </p>
          <div class="actions">
            <a class="btn primary" routerLink="/discover"><i-pup name="search" />Browse dogs</a>
            <a class="btn outline" [routerLink]="s.user() ? '/my-dogs/new' : '/auth/register'"
              >Add your dog<i-pup name="plus"
            /></a>
          </div>
        </div>
        <div class="art" aria-hidden="true">
          <svg viewBox="0 0 640 510" class="paint">
            <path
              fill="#f7c66c"
              d="M51 487C-38 285 117 65 302 61c108-2 184 58 242 120 88 92 121 207 74 324Z"
            />
            <path
              d="M126 102C115 84 76 66 87 46c8-12 24-5 32 8 8-37 51-34 34 4-7 15-20 31-27 44Z"
              fill="none"
              stroke="#ce5738"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="5"
              transform="rotate(-14 120 62)"
            />
            <path
              stroke="#20563f"
              stroke-linecap="round"
              stroke-width="6"
              d="M572 119l20-27m-7 42 34-12m-29 31 25 5"
            />
            <path
              d="M15 320q-13-28-32-36m26 59-39-10"
              fill="none"
              stroke="#e9a53d"
              stroke-linecap="round"
              stroke-width="6"
            />
          </svg>
          <img fetchpriority="high" src="/companions.webp" alt="" />
        </div>
      </div>
      <svg class="wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
        <path fill="white" d="M0 33C334 -33 724 94 1117 28Q1300 -1 1440 23V60H0Z" />
      </svg>
    </section>
    <section class="wrap meet">
      <div class="between">
        <div>
          <h2>Meet dogs in Ibadan</h2>
          <p>Sample profiles for the pilot preview</p>
        </div>
        <a class="text-link" routerLink="/discover">View all dogs <i-pup name="arrow" /></a>
      </div>
      <div class="cards">
        @for (d of nearby(); track d.id) {
          <dog-card [dog]="d" />
        } @empty {
          <p>No dogs nearby yet. <a routerLink="/discover">Browse other cities</a></p>
        }
      </div>
    </section>
    <section id="how" class="tint">
      <div class="wrap">
        <h2>How it works</h2>
        <div class="steps">
          <article>
            <i-pup name="dogs" />
            <h3>Introduce your dog</h3>
            <p>Add photos, temperament and health details. You decide when to publish.</p>
          </article>
          <article>
            <i-pup name="search" />
            <h3>Explore nearby profiles</h3>
            <p>Filter by location, breed and age. Health details come from each owner.</p>
          </article>
          <article>
            <i-pup name="messages" />
            <h3>Talk with the owner</h3>
            <p>
              Send an introduction. Once accepted, discuss questions privately before deciding to meet.
            </p>
          </article>
        </div>
      </div>
    </section>
    <section class="wrap care" id="safety">
      <i-pup name="shield" />
      <div>
        <h2>Put their wellbeing first</h2>
        <p>
          Profiles can help start a conversation. Ask a qualified vet about maturity, health checks and
          breed-specific screening before considering breeding.
        </p>
        <a routerLink="/help" class="text-link">Read our safety guide <i-pup name="arrow" /></a>
      </div>
    </section>`,
})
export class Landing {
  s = inject(Store);
  nearby() {
    return this.s
      .publicDogs()
      .filter((d) => d.city === 'Ibadan' && d.availability === 'Open to enquiries')
      .slice(0, 4);
  }
}

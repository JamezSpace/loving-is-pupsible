import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Dog, age } from '../core/models';
import { Icon } from './icon';

@Component({
  selector: 'dog-card',
  imports: [RouterLink, Icon],
  template: ` <a class="dog-card" [state]="{ source: source() }" [routerLink]="['/dogs', dog().id]">
    <div class="photo">
      @if (dog().photos.length) {
        <img loading="lazy" [src]="dog().photos[0]" [alt]="dog().breed" />
      } @else {
        <i-pup name="dogs" />
      }
      @if (dog().sex) {
        <span class="sex"
          ><i-pup [name]="dog().sex === 'Male' ? 'male' : 'female'" />{{ dog().sex }}</span
        >
      }
    </div>
    <div class="card-details">
      <h3>{{ dog().name || 'Untitled dog' }}</h3>
      <p>{{ dog().breed || 'Breed missing' }} · {{ age(dog()) }}</p>
      <small><i-pup name="pin" />{{ dog().city }}, Nigeria</small>
      @if (owned()) {
        <span class="tag">{{ dog().hidden ? 'Hidden' : dog().status }}</span>
      } @else if (dog().availability !== 'Open to enquiries') {
        <span class="tag">{{ dog().availability }}</span>
      }
    </div>
  </a>`,
})
export class DogCard {
  dog = input.required<Dog>();
  owned = input(false);
  source = input('');
  age = age;
}

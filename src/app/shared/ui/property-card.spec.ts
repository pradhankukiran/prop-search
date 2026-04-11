import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { searchProperties } from '../../core/data/mock-data';
import { DEFAULT_SEARCH_FILTERS } from '../../core/data/models';
import { PropertyCard } from './property-card';

describe('PropertyCard', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PropertyCard],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('emits the selected property id when the image button is clicked', () => {
    const fixture = TestBed.createComponent(PropertyCard);
    const property = searchProperties(DEFAULT_SEARCH_FILTERS).items[0];
    let selectedId = '';

    fixture.componentRef.setInput('property', property);
    fixture.componentInstance.selectProperty.subscribe((value) => {
      selectedId = value;
    });
    fixture.detectChanges();

    const mapBtn = fixture.nativeElement.querySelector(`[aria-label="View ${property.title} on map"]`) as HTMLButtonElement;
    mapBtn.click();

    expect(selectedId).toBe(property.id);
  });

  it('emits the full property when the save button is clicked', () => {
    const fixture = TestBed.createComponent(PropertyCard);
    const property = searchProperties(DEFAULT_SEARCH_FILTERS).items[0];
    let savedId = '';

    fixture.componentRef.setInput('property', property);
    fixture.componentInstance.toggleSaved.subscribe((value) => {
      savedId = value.id;
    });
    fixture.detectChanges();

    const saveBtn = fixture.nativeElement.querySelector(`[aria-label="Save ${property.title}"]`) as HTMLButtonElement;
    saveBtn.click();

    expect(savedId).toBe(property.id);
  });
});

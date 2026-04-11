import { TestBed } from '@angular/core/testing';
import { MarketMap } from './market-map';
import { searchProperties } from '../../core/data/mock-data';
import { DEFAULT_SEARCH_FILTERS, type PropertySummary } from '../../core/data/models';

describe('MarketMap', () => {
  let properties: PropertySummary[];

  beforeEach(async () => {
    properties = searchProperties(DEFAULT_SEARCH_FILTERS).items.slice(0, 5);
    await TestBed.configureTestingModule({
      imports: [MarketMap],
    }).compileComponents();
  });

  it('renders a marker button for each property', () => {
    const fixture = TestBed.createComponent(MarketMap);
    fixture.componentRef.setInput('properties', properties);
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('.map-surface button');
    expect(buttons.length).toBe(properties.length);
  });

  it('emits propertySelected when a marker is clicked', () => {
    const fixture = TestBed.createComponent(MarketMap);
    fixture.componentRef.setInput('properties', properties);
    fixture.detectChanges();
    let emittedId = '';

    fixture.componentInstance.propertySelected.subscribe((id) => {
      emittedId = id;
    });

    const buttons = fixture.nativeElement.querySelectorAll('.map-surface button');
    (buttons[2] as HTMLButtonElement).click();

    expect(emittedId).toBe(properties[2].id);
  });

  it('shows a price label for the selected property', () => {
    const fixture = TestBed.createComponent(MarketMap);
    fixture.componentRef.setInput('properties', properties);
    fixture.componentRef.setInput('selectedId', properties[0].id);
    fixture.detectChanges();

    const priceLabel = fixture.nativeElement.querySelector('.map-surface .absolute span.border');
    expect(priceLabel).toBeTruthy();
  });

  it('displays a detail panel when a property is selected', () => {
    const fixture = TestBed.createComponent(MarketMap);
    fixture.componentRef.setInput('properties', properties);
    fixture.componentRef.setInput('selectedId', properties[1].id);
    fixture.detectChanges();

    const panel = fixture.nativeElement.querySelector('.map-surface > .absolute.bottom-4');
    expect(panel).toBeTruthy();
    expect(panel.textContent).toContain(properties[1].title);
  });
});

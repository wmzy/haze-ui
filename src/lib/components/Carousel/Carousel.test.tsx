import type { ComponentProps } from 'react';

import type { CarouselHandle } from './Carousel';

import { createRef } from 'react';

import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useControl } from 'react-use-control';

import { stubScrollIntoView } from '../../utils/testing/stub-scroll-into-view';

import Carousel from './Carousel';


import CarouselSlide from './CarouselSlide';

const { fn: scrollIntoView, restore: restoreScrollIntoView } =
  stubScrollIntoView();
afterAll(restoreScrollIntoView);

function ProbeCarousel(props: Partial<ComponentProps<typeof Carousel>>) {
  const [current, , control] = useControl(undefined, 0);
  return (
    <>
      <Carousel value={control} {...props}>
        <CarouselSlide>A</CarouselSlide>
        <CarouselSlide>B</CarouselSlide>
        <CarouselSlide>C</CarouselSlide>
      </Carousel>
      <output data-testid="slide">{current}</output>
    </>
  );
}

const regionOf = () =>
  screen.getByRole('region', { name: 'Carousel' });
const trackOf = () => regionOf().firstElementChild as HTMLElement;
const slideOf = () => screen.getByTestId('slide');

function mockWidth(el: HTMLElement, width: number) {
  el.getBoundingClientRect = () =>
    ({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: width,
      bottom: 0,
      width,
      height: 0,
      toJSON: () => ({}),
    });
}

function pointerDrag(
  el: HTMLElement,
  from: number,
  to: number,
  pointerType = 'mouse'
) {
  fireEvent.pointerDown(el, {
    pointerId: 1,
    pointerType,
    button: 0,
    clientX: from,
  });
  fireEvent.pointerMove(el, {
    pointerId: 1,
    pointerType,
    clientX: (from + to) / 2,
  });
  fireEvent.pointerMove(el, { pointerId: 1, pointerType, clientX: to });
  fireEvent.pointerUp(el, { pointerId: 1, pointerType, clientX: to });
}

describe('Carousel', () => {
  it('renders with carousel role', () => {
    render(
      <Carousel>
        <CarouselSlide>Slide 1</CarouselSlide>
        <CarouselSlide>Slide 2</CarouselSlide>
      </Carousel>
    );
    expect(screen.getByRole('region', { name: 'Carousel' })).toBeInTheDocument();
  });

  it('renders slides', () => {
    render(
      <Carousel>
        <CarouselSlide>Slide 1</CarouselSlide>
        <CarouselSlide>Slide 2</CarouselSlide>
      </Carousel>
    );
    expect(screen.getByText('Slide 1')).toBeInTheDocument();
    expect(screen.getByText('Slide 2')).toBeInTheDocument();
  });

  it('renders navigation buttons for multiple slides', () => {
    render(
      <Carousel>
        <CarouselSlide>Slide 1</CarouselSlide>
        <CarouselSlide>Slide 2</CarouselSlide>
      </Carousel>
    );
    expect(screen.getByRole('button', { name: 'Previous slide' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next slide' })).toBeInTheDocument();
  });

  it('does not render navigation for single slide', () => {
    render(
      <Carousel>
        <CarouselSlide>Only one</CarouselSlide>
      </Carousel>
    );
    expect(screen.queryByRole('button', { name: 'Previous slide' })).not.toBeInTheDocument();
  });

  it('renders dot indicators', () => {
    render(
      <Carousel>
        <CarouselSlide>A</CarouselSlide>
        <CarouselSlide>B</CarouselSlide>
        <CarouselSlide>C</CarouselSlide>
      </Carousel>
    );
    expect(screen.getByRole('button', { name: 'Go to slide 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go to slide 2' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go to slide 3' })).toBeInTheDocument();
  });

  it('navigates with next/prev buttons', async () => {
    const user = userEvent.setup();
    render(
      <Carousel>
        <CarouselSlide>A</CarouselSlide>
        <CarouselSlide>B</CarouselSlide>
      </Carousel>
    );
    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    await user.click(screen.getByRole('button', { name: 'Previous slide' }));
  });

  it('navigates with dot indicators', async () => {
    const user = userEvent.setup();
    render(
      <Carousel>
        <CarouselSlide>A</CarouselSlide>
        <CarouselSlide>B</CarouselSlide>
      </Carousel>
    );
    await user.click(screen.getByRole('button', { name: 'Go to slide 2' }));
  });

  it('steps slides with the region arrow keys and Home/End', async () => {
    const user = userEvent.setup();
    function KeyboardCarousel() {
      const [current, , control] = useControl(undefined, 0);
      return (
        <>
          <Carousel value={control}>
            <CarouselSlide>A</CarouselSlide>
            <CarouselSlide>B</CarouselSlide>
            <CarouselSlide>C</CarouselSlide>
          </Carousel>
          <output data-testid="slide">{current}</output>
        </>
      );
    }
    render(<KeyboardCarousel />);
    const region = screen.getByRole('region', { name: 'Carousel' });
    region.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('slide')).toHaveTextContent('1');
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByTestId('slide')).toHaveTextContent('0');
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByTestId('slide')).toHaveTextContent('2');
    await user.keyboard('{End}');
    expect(screen.getByTestId('slide')).toHaveTextContent('2');
    await user.keyboard('{Home}');
    expect(screen.getByTestId('slide')).toHaveTextContent('0');
  });

  it('mirrors the arrow keys under dir="rtl"', async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <ProbeCarousel />
      </div>
    );
    regionOf().focus();
    await user.keyboard('{ArrowLeft}');
    expect(slideOf()).toHaveTextContent('1');
    await user.keyboard('{ArrowRight}');
    expect(slideOf()).toHaveTextContent('0');
  });

  it('applies className', () => {
    render(
      <Carousel className="custom">
        <CarouselSlide>A</CarouselSlide>
      </Carousel>
    );
    expect(screen.getByRole('region')).toHaveClass('custom');
  });

  it('auto-plays when enabled and wraps around', () => {
    vi.useFakeTimers();
    render(<ProbeCarousel autoPlay interval={1000} />);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(slideOf()).toHaveTextContent('1');
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(slideOf()).toHaveTextContent('2');
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(slideOf()).toHaveTextContent('0');
    vi.useRealTimers();
  });

  it('keeps playing on hover without pauseOnHover', () => {
    vi.useFakeTimers();
    render(<ProbeCarousel autoPlay interval={1000} />);
    fireEvent.pointerEnter(regionOf());
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(slideOf()).toHaveTextContent('1');
    vi.useRealTimers();
  });

  it('has no axe violations', async () => {
    const { axe } = await import('jest-axe');
    render(
      <Carousel>
        <CarouselSlide>Slide 1</CarouselSlide>
        <CarouselSlide>Slide 2</CarouselSlide>
        <CarouselSlide>Slide 3</CarouselSlide>
      </Carousel>
    );
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });

  it('has no axe violations after navigating to the next slide', async () => {
    const { axe } = await import('jest-axe');
    const user = userEvent.setup();
    render(
      <Carousel>
        <CarouselSlide>Slide 1</CarouselSlide>
        <CarouselSlide>Slide 2</CarouselSlide>
      </Carousel>
    );
    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});

describe('Carousel pauseOnHover', () => {
  it('pauses on hover and resumes with the remaining budget', () => {
    vi.useFakeTimers();
    render(<ProbeCarousel autoPlay interval={1000} pauseOnHover />);
    act(() => {
      vi.advanceTimersByTime(400);
    });
    fireEvent.pointerEnter(regionOf());
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(slideOf()).toHaveTextContent('0');
    fireEvent.pointerLeave(regionOf());
    act(() => {
      vi.advanceTimersByTime(599);
    });
    expect(slideOf()).toHaveTextContent('0');
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(slideOf()).toHaveTextContent('1');
    vi.useRealTimers();
  });

  it('pauses while focus is within and resumes when it leaves', () => {
    vi.useFakeTimers();
    render(<ProbeCarousel autoPlay interval={1000} pauseOnHover />);
    const dot = screen.getByRole('button', { name: 'Go to slide 2' });
    const next = screen.getByRole('button', { name: 'Next slide' });
    fireEvent.focus(dot);
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(slideOf()).toHaveTextContent('0');
    fireEvent.blur(dot, { relatedTarget: next });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(slideOf()).toHaveTextContent('0');
    fireEvent.blur(next, { relatedTarget: document.body });
    act(() => {
      vi.advanceTimersByTime(999);
    });
    expect(slideOf()).toHaveTextContent('0');
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(slideOf()).toHaveTextContent('1');
    vi.useRealTimers();
  });
});

describe('Carousel pointer drag', () => {
  it('follows the pointer by driving scrollLeft and pages past the threshold', () => {
    render(<ProbeCarousel />);
    const track = trackOf();
    mockWidth(track, 400);
    fireEvent.pointerDown(track, {
      pointerId: 1,
      pointerType: 'mouse',
      button: 0,
      clientX: 200,
    });
    fireEvent.pointerMove(track, {
      pointerId: 1,
      pointerType: 'mouse',
      clientX: 150,
    });
    expect(track.scrollLeft).toBe(50);
    fireEvent.pointerMove(track, { pointerId: 1, pointerType: 'mouse', clientX: 60 });
    fireEvent.pointerUp(track, { pointerId: 1, pointerType: 'mouse', clientX: 60 });
    expect(slideOf()).toHaveTextContent('1');
    expect(track.style.scrollBehavior).toBe('');
    expect(track.style.scrollSnapType).toBe('');
    expect(track.style.userSelect).toBe('');
  });

  it('pages to the previous slide when dragging right', () => {
    render(<ProbeCarousel />);
    const track = trackOf();
    mockWidth(track, 400);
    pointerDrag(track, 200, 380);
    expect(slideOf()).toHaveTextContent('2');
  });

  it('snaps back when the drag stays below the threshold', () => {
    render(<ProbeCarousel />);
    const track = trackOf();
    mockWidth(track, 400);
    const spy = vi.spyOn(track.children[0] as HTMLElement, 'scrollIntoView');
    pointerDrag(track, 200, 160);
    expect(slideOf()).toHaveTextContent('0');
    expect(spy).toHaveBeenLastCalledWith({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'start',
    });
  });

  it('leaves touch scrolling to the native scroller in slide mode', () => {
    render(<ProbeCarousel />);
    const track = trackOf();
    const down = new PointerEvent('pointerdown', {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      pointerType: 'touch',
      button: 0,
      clientX: 200,
    });
    track.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(false);
    fireEvent.pointerMove(track, { pointerId: 1, pointerType: 'touch', clientX: 50 });
    fireEvent.pointerUp(track, { pointerId: 1, pointerType: 'touch', clientX: 50 });
    expect(track.scrollLeft).toBe(0);
    expect(slideOf()).toHaveTextContent('0');
    expect(track.style.userSelect).toBe('');
  });

  it('mirrors the drag paging direction under dir="rtl"', () => {
    render(
      <div dir="rtl">
        <ProbeCarousel />
      </div>
    );
    const track = trackOf();
    mockWidth(track, 400);
    pointerDrag(track, 200, 380);
    expect(slideOf()).toHaveTextContent('1');
  });

  it('swallows the click that follows a paging drag', () => {
    const onClick = vi.fn();
    render(
      <Carousel>
        <CarouselSlide>
          <button type="button" onClick={onClick}>
            Inner
          </button>
        </CarouselSlide>
        <CarouselSlide>B</CarouselSlide>
      </Carousel>
    );
    const track = trackOf();
    mockWidth(track, 400);
    pointerDrag(track, 200, 380);
    fireEvent.click(screen.getByRole('button', { name: 'Inner' }));
    expect(onClick).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Inner' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('blocks native drag of slide content during a drag session', () => {
    render(<ProbeCarousel />);
    const track = trackOf();
    fireEvent.pointerDown(track, {
      pointerId: 1,
      pointerType: 'mouse',
      button: 0,
      clientX: 200,
    });
    fireEvent.pointerMove(track, { pointerId: 1, pointerType: 'mouse', clientX: 100 });
    const dragStart = new Event('dragstart', {
      bubbles: true,
      cancelable: true,
    });
    track.dispatchEvent(dragStart);
    expect(dragStart.defaultPrevented).toBe(true);
    fireEvent.pointerUp(track, { pointerId: 1, pointerType: 'mouse', clientX: 100 });
  });

  it('pauses autoPlay for the whole press session and resumes with the budget', () => {
    vi.useFakeTimers();
    render(<ProbeCarousel autoPlay interval={1000} />);
    const track = trackOf();
    mockWidth(track, 400);
    fireEvent.pointerDown(track, {
      pointerId: 1,
      pointerType: 'mouse',
      button: 0,
      clientX: 200,
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(slideOf()).toHaveTextContent('0');
    fireEvent.pointerUp(track, { pointerId: 1, pointerType: 'mouse', clientX: 205 });
    act(() => {
      vi.advanceTimersByTime(999);
    });
    expect(slideOf()).toHaveTextContent('0');
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(slideOf()).toHaveTextContent('1');
    vi.useRealTimers();
  });
});

describe('Carousel fade effect', () => {
  const fadeSlides = () => screen.getAllByRole('group', { hidden: true });

  it('stacks slides and marks only the active one', () => {
    render(<ProbeCarousel effect="fade" />);
    const slides = fadeSlides();
    expect(slides).toHaveLength(3);
    expect(slides[0]).toHaveAttribute('data-active');
    expect(slides[0]).not.toHaveAttribute('inert');
    expect(slides[1]).toHaveAttribute('inert');
    expect(slides[1]).not.toHaveAttribute('data-active');
  });

  it('switches by value without going through the scroll API', async () => {
    const user = userEvent.setup();
    render(<ProbeCarousel effect="fade" />);
    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    const slides = fadeSlides();
    expect(slides[1]).toHaveAttribute('data-active');
    expect(slides[0]).toHaveAttribute('inert');
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('wraps around', async () => {
    const user = userEvent.setup();
    render(<ProbeCarousel effect="fade" />);
    await user.click(screen.getByRole('button', { name: 'Go to slide 3' }));
    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(slideOf()).toHaveTextContent('0');
    expect(fadeSlides()[0]).toHaveAttribute('data-active');
  });

  it('steps with the region arrow keys', async () => {
    const user = userEvent.setup();
    render(<ProbeCarousel effect="fade" />);
    regionOf().focus();
    await user.keyboard('{ArrowRight}');
    expect(slideOf()).toHaveTextContent('1');
    await user.keyboard('{Home}');
    expect(slideOf()).toHaveTextContent('0');
  });

  it('pages by drag, touch included (no native scroller to protect)', () => {
    render(<ProbeCarousel effect="fade" />);
    const track = trackOf();
    mockWidth(track, 400);
    pointerDrag(track, 200, 20, 'mouse');
    expect(slideOf()).toHaveTextContent('1');
    pointerDrag(track, 200, 20, 'touch');
    expect(slideOf()).toHaveTextContent('2');
  });

  it('has no axe violations', async () => {
    const { axe } = await import('jest-axe');
    render(
      <Carousel effect="fade">
        <CarouselSlide>Slide 1</CarouselSlide>
        <CarouselSlide>Slide 2</CarouselSlide>
        <CarouselSlide>Slide 3</CarouselSlide>
      </Carousel>
    );
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});

describe('Carousel imperative handle', () => {
  it('steps with next/prev and wraps around', () => {
    const ref = createRef<CarouselHandle>();
    render(<ProbeCarousel ref={ref} />);
    act(() => ref.current?.next());
    expect(slideOf()).toHaveTextContent('1');
    act(() => ref.current?.next());
    expect(slideOf()).toHaveTextContent('2');
    act(() => ref.current?.next());
    expect(slideOf()).toHaveTextContent('0');
    act(() => ref.current?.prev());
    expect(slideOf()).toHaveTextContent('2');
  });

  it('scrollTo drives the same value path as the dots and scrolls the slide into view', () => {
    const ref = createRef<CarouselHandle>();
    render(<ProbeCarousel ref={ref} />);
    const track = trackOf();
    const spy = vi.spyOn(track.children[2] as HTMLElement, 'scrollIntoView');
    act(() => ref.current?.scrollTo(2));
    expect(slideOf()).toHaveTextContent('2');
    expect(spy).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'start',
    });
  });

  it('clamps scrollTo into the slide range and floors fractions', () => {
    const ref = createRef<CarouselHandle>();
    render(<ProbeCarousel ref={ref} />);
    act(() => ref.current?.scrollTo(99));
    expect(slideOf()).toHaveTextContent('2');
    act(() => ref.current?.scrollTo(-3));
    expect(slideOf()).toHaveTextContent('0');
    act(() => ref.current?.scrollTo(1.9));
    expect(slideOf()).toHaveTextContent('1');
  });

  it('switches fade slides without going through the scroll API', () => {
    const ref = createRef<CarouselHandle>();
    render(<ProbeCarousel ref={ref} effect="fade" />);
    act(() => ref.current?.next());
    expect(slideOf()).toHaveTextContent('1');
    const slides = screen.getAllByRole('group', { hidden: true });
    expect(slides[1]).toHaveAttribute('data-active');
    expect(slides[0]).toHaveAttribute('inert');
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('is a no-op on an empty carousel (no NaN slide index)', () => {
    const ref = createRef<CarouselHandle>();
    render(<Carousel ref={ref}>{null}</Carousel>);
    act(() => {
      ref.current?.next();
      ref.current?.prev();
      ref.current?.scrollTo(2);
    });
    expect(regionOf()).toBeInTheDocument();
  });
});

describe('Carousel default-form regression guard', () => {
  it('renders no trace of the new props when they are omitted', () => {
    render(<ProbeCarousel />);
    const track = trackOf();
    expect(track.className.trim().split(/\s+/)).toHaveLength(1);
    expect(track.getAttribute('style')).toBeNull();
    const slides = screen.getAllByRole('group');
    for (const slide of slides) {
      expect(slide).not.toHaveAttribute('inert');
      expect(slide).not.toHaveAttribute('data-active');
    }
  });

  it('treats an explicit slide effect as the default', () => {
    const { rerender } = render(<ProbeCarousel />);
    const track = trackOf();
    const defaultClass = track.className;
    rerender(<ProbeCarousel effect="slide" />);
    expect(track.className).toBe(defaultClass);
  });
});

describe('CarouselSlide', () => {
  it('renders children with slide role', () => {
    render(
      <Carousel>
        <CarouselSlide>Content</CarouselSlide>
        <CarouselSlide>Content 2</CarouselSlide>
      </Carousel>
    );
    const slides = screen.getAllByRole('group');
    expect(slides).toHaveLength(2);
  });

  it('applies className', () => {
    render(
      <Carousel>
        <CarouselSlide className="custom">A</CarouselSlide>
        <CarouselSlide>B</CarouselSlide>
      </Carousel>
    );
    expect(screen.getAllByRole('group')[0]).toHaveClass('custom');
  });
});

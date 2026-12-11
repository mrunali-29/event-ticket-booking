import { HTMLAttributes, ReactNode } from 'react';

interface Props extends HTMLAttributes<HTMLElement> {
  /** The tear-off part, below the dashed line (beside it on wide screens if `wide`). */
  stub: ReactNode;
  children: ReactNode;
  wide?: boolean;
  /** Background class of whatever is behind the ticket, to "cut out" the notches. */
  notch?: string;
}

/** A ticket shape: two parts joined by a dashed tear line with a notch at each end. */
export function Ticket({ stub, children, wide = false, notch = 'bg-page', className = '', ...rest }: Props) {
  const hole = `absolute size-6 rounded-full border border-line ${notch}`;
  return (
    <article {...rest} className={`card relative flex flex-col overflow-hidden ${wide ? 'sm:flex-row' : ''} ${className}`}>
      <div className="min-w-0 flex-1">{children}</div>
      <div className={`relative border-t-2 border-dashed border-line ${wide ? 'sm:w-52 sm:border-t-0 sm:border-l-2' : ''}`}>
        <span aria-hidden="true" className={`${hole} -top-[13px] -left-3`} />
        <span aria-hidden="true" className={`${hole} -top-[13px] -right-3 ${wide ? 'sm:top-auto sm:right-auto sm:-bottom-3 sm:-left-[13px]' : ''}`} />
        {wide && <span aria-hidden="true" className={`${hole} -top-3 -left-[13px] hidden sm:block`} />}
        {stub}
      </div>
    </article>
  );
}

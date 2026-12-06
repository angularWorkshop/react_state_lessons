import { useState, type ReactElement } from 'react';

import { RatesWidget } from './rates-widget';
import { NewsWidget, ProfileWidget, ReportPanel } from './widgets';

export function Dashboard(): ReactElement {
  const [showNews, setShowNews] = useState(true);
  const [showReport, setShowReport] = useState(false);

  return (
    <>
      <div className="row">
        <button type="button" onClick={() => setShowNews((value) => !value)}>
          {showNews ? 'Hide news' : 'Show news'}
        </button>
        <button type="button" onClick={() => setShowReport((value) => !value)}>
          {showReport ? 'Close report' : 'Open report'}
        </button>
      </div>
      <RatesWidget />
      <ProfileWidget />
      {showNews ? <NewsWidget /> : null}
      {showReport ? <ReportPanel /> : null}
    </>
  );
}

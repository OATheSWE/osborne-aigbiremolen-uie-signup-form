import { HttpErrorResponse } from '@angular/common/http';
import { messageForHttpFailure } from './http-error';

describe('messageForHttpFailure', () => {
  it('does not include request details in the message', () => {
    const error = new HttpErrorResponse({
      status: 500,
      statusText: 'Server Error',
      url: '/api/signup',
      error: { email: 'alex.watt@example.com' },
    });

    const message = messageForHttpFailure(error);
    expect(message).toContain('unavailable');
    expect(message.toLowerCase()).not.toContain('alex');
    expect(message).not.toContain('@example.com');
  });

  it('explains a dropped connection', () => {
    const error = new HttpErrorResponse({ status: 0, statusText: 'Unknown Error', url: '/api/signup' });
    expect(messageForHttpFailure(error)).toContain('reach the server');
  });
});

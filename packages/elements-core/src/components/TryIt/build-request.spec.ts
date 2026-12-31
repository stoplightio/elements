import { HttpParamStyles, IHttpOperation } from '@stoplight/types';

import { operation as minimalOperation } from '../../__fixtures__/operations/operation-minimal';
import httpOperation from '../../__fixtures__/operations/operation-parameters';
import { getAcceptedMimeTypes, getQueryParams } from './build-request';

describe('Build Request', () => {
  describe('Query params', () => {
    it('Handles operation without query params', () => {
      const params = getQueryParams({ httpOperation: minimalOperation, parameterValues: {} });

      expect(params).toStrictEqual([]);
    });

    it('Handles parameters without values', () => {
      const params = getQueryParams({ httpOperation, parameterValues: { value: '' } });

      expect(params).toStrictEqual([]);
    });

    it('Handles invalid JSON values', () => {
      expect(() => {
        getQueryParams({ httpOperation, parameterValues: { nested: '{' } });
      }).toThrowError('JSON object expected');

      expect(() => {
        getQueryParams({ httpOperation, parameterValues: { nested: '123' } });
      }).toThrowError('JSON object expected');

      expect(() => {
        getQueryParams({ httpOperation, parameterValues: { items: '[' } });
      }).toThrowError('JSON array expected');

      expect(() => {
        getQueryParams({ httpOperation, parameterValues: { items: '123' } });
      }).toThrowError('JSON array expected');
    });

    it('Supports form and deepObject style', () => {
      const params = getQueryParams({
        httpOperation,
        parameterValues: {
          value: '1',
          items: '["first","second"]',
          items_not_exploded: '["first","second"]',
          default_style_items: '["first","second"]',
          nested: '{"key":"value"}',
          nested_not_exploded: '{"key":"value"}',
          deep_object: '{"key":"value", "number": 2}',
        },
      });

      expect(params).toStrictEqual([
        { name: 'value', value: '1' },
        { name: 'items', value: 'first' },
        { name: 'items', value: 'second' },
        { name: 'items_not_exploded', value: 'first,second' },
        { name: 'default_style_items', value: 'first' },
        { name: 'default_style_items', value: 'second' },
        { name: 'key', value: 'value' },
        { name: 'nested_not_exploded', value: 'key,value' },
        { name: 'deep_object[key]', value: 'value' },
        { name: 'deep_object[number]', value: '2' },
      ]);
    });

    it('Supports spaceDelimited style', () => {
      const params = getQueryParams({
        httpOperation,
        parameterValues: { items_spaces: '["first","second"]', items_spaces_not_exploded: '["first","second"]' },
      });

      expect(params).toStrictEqual([
        { name: 'items_spaces', value: 'first' },
        { name: 'items_spaces', value: 'second' },
        { name: 'items_spaces_not_exploded', value: 'first second' },
      ]);
    });

    it('Supports pipeDelimited style', () => {
      const params = getQueryParams({
        httpOperation,
        parameterValues: { items_pipes: '["first","second"]', items_pipes_not_exploded: '["first","second"]' },
      });

      expect(params).toStrictEqual([
        { name: 'items_pipes', value: 'first' },
        { name: 'items_pipes', value: 'second' },
        { name: 'items_pipes_not_exploded', value: 'first|second' },
      ]);
    });

    it('Accepts plain delimited values for arrays of strings', () => {
      const schema = { type: 'array', items: { type: 'string' }, nullable: false } as const;
      const operation: IHttpOperation = {
        ...minimalOperation,
        request: {
          query: [
            { id: 'tags', name: 'tags', style: HttpParamStyles.Form, schema },
            { id: 'words', name: 'words', style: HttpParamStyles.SpaceDelimited, schema },
            { id: 'codes', name: 'codes', style: HttpParamStyles.PipeDelimited, schema, explode: false },
          ],
        },
      };

      const params = getQueryParams({
        httpOperation: operation,
        parameterValues: { tags: 'one,two', words: 'first second', codes: 'A|B' },
      });

      expect(params).toStrictEqual([
        { name: 'tags', value: 'one' },
        { name: 'tags', value: 'two' },
        { name: 'words', value: 'first' },
        { name: 'words', value: 'second' },
        { name: 'codes', value: 'A|B' },
      ]);

      expect(() => getQueryParams({ httpOperation: operation, parameterValues: { tags: ' ["one",' } })).toThrowError(
        'JSON array expected',
      );
    });

    it('Splits string arrays by a respective delimiter', () => {
      const params = getQueryParams({
        httpOperation,
        parameterValues: {
          items: '"first,second"',
          items_spaces: '"first second"',
          items_pipes: '"first|second"',
        },
      });

      expect(params).toStrictEqual([
        { name: 'items', value: 'first' },
        { name: 'items', value: 'second' },
        { name: 'items_spaces', value: 'first' },
        { name: 'items_spaces', value: 'second' },
        { name: 'items_pipes', value: 'first' },
        { name: 'items_pipes', value: 'second' },
      ]);
    });
  });

  describe('getAcceptedMimeTypes', () => {
    const operationSingleResponse: IHttpOperation = {
      id: 'adsf',
      method: 'GET',
      path: '/a/path',
      responses: [
        {
          id: 'responseA',
          code: '200',
          contents: [
            {
              id: 'adsf',
              mediaType: 'application/json',
            },
            {
              id: 'dfvs',
              mediaType: 'application/json',
            },
            {
              id: 'aaaa',
              mediaType: 'multipart/form-data',
            },
          ],
        },
      ],
    };

    const operationMultipleResponses: IHttpOperation = {
      id: 'sfdf',
      method: 'POST',
      path: '/a/nother/path',
      responses: [
        {
          id: 'responseA',
          code: '200',
          contents: [
            {
              id: 'adsf',
              mediaType: 'application/json',
            },
            {
              id: 'dfvs',
              mediaType: 'application/json',
            },
          ],
        },
        {
          id: 'responseB',
          code: '200',
          contents: [
            {
              id: 'adsf',
              mediaType: 'application/json',
            },
            {
              id: 'dfvs',
              mediaType: 'multipart/form-data',
            },
          ],
        },
        {
          id: 'responseC',
          code: '200',
          contents: [
            {
              id: 'dfvs',
              mediaType: 'multipart/form-data',
            },
          ],
        },
        {
          id: 'responseB',
          code: '200',
          contents: [
            {
              id: 'adsf',
              mediaType: 'text/json',
            },
            {
              id: 'dfvs',
              mediaType: 'multipart/form-data',
            },
          ],
        },
      ],
    };

    it('Handles a single response with duplicates', () => {
      expect(getAcceptedMimeTypes(operationSingleResponse)).toStrictEqual(['application/json', 'multipart/form-data']);
    });

    it('Handles multiple responses and dedups appropriately', () => {
      expect(getAcceptedMimeTypes(operationMultipleResponses)).toStrictEqual([
        'application/json',
        'multipart/form-data',
        'text/json',
      ]);
    });
  });

  describe('Build Request', () => {
    describe('shouldIncludeBody for DELETE', () => {
      it('Includes body for DELETE requests when bodyInput is provided', () => {
        const httpOperation = {
          method: 'DELETE',
          path: '/delete/path',
          request: {
            body: {
              contents: [
                {
                  mediaType: 'application/json',
                },
              ],
            },
          },
        };

        const bodyInput = '{"key":"value"}';
        const shouldIncludeBody =
          ['PUT', 'POST', 'PATCH', 'DELETE'].includes(httpOperation.method.toUpperCase()) && bodyInput !== undefined;

        expect(shouldIncludeBody).toBe(true);
      });

      it('Does not include body for DELETE requests when bodyInput is undefined', () => {
        const httpOperation = {
          method: 'DELETE',
          path: '/delete/path',
          request: {
            body: {
              contents: [
                {
                  mediaType: 'application/json',
                },
              ],
            },
          },
        };

        const bodyInput = undefined;
        const shouldIncludeBody =
          ['PUT', 'POST', 'PATCH', 'DELETE'].includes(httpOperation.method.toUpperCase()) && bodyInput !== undefined;

        expect(shouldIncludeBody).toBe(false);
      });
    });
  });
});

import { BillSourceRegistryService } from './bill-source-registry.service';
import { CollectUploadBillProvider } from './collect-upload.provider';
import { QueryApiBillProvider } from './query-api.provider';
import { SftpFileBillProvider } from './sftp-file.provider';

describe('BillSourceRegistryService', () => {
  const collectUpload = new CollectUploadBillProvider();
  const queryApi = new QueryApiBillProvider();
  const sftpFile = new SftpFileBillProvider();
  const registry = new BillSourceRegistryService(collectUpload, queryApi, sftpFile);

  it('resolves each method to its matching provider', () => {
    expect(registry.get('COLLECT_UPLOAD')).toBe(collectUpload);
    expect(registry.get('QUERY_API')).toBe(queryApi);
    expect(registry.get('SFTP_FILE')).toBe(sftpFile);
  });
});

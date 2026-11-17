<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSettingRequest;
use App\Http\Requests\UpdateSettingRequest;
use App\Http\Resources\SettingResource;
use App\Models\Setting;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class SettingController extends Controller
{
    public function index()
    {
        $setting = Setting::first();

        if (!$setting) {

            $setting = Setting::create([

                'institution_name' => 'SIGAR',

                'email' => 'geral@sigar.ao',

                'phone' => '',

                'address' => '',

                'academic_year' => date('Y'),

                'language' => 'pt',

                'timezone' => 'Africa/Luanda',

                'currency' => 'AOA',

                'maintenance' => false,

                'registration' => true,

                'notifications' => true

            ]);

        }

        return response()->json([

            'success'=>true,

            'data'=>new SettingResource($setting)

        ]);
    }

    public function update(UpdateSettingRequest $request)
    {
        $setting = Setting::first();

        if(!$setting){

            $setting = new Setting();

        }

        $setting->fill(

            $request->validated()

        );

        $setting->save();

        return response()->json([

            'success'=>true,

            'message'=>'Configurações actualizadas com sucesso.',

            'data'=>new SettingResource($setting)

        ]);
    }

    public function uploadLogo(Request $request)
{
    $request->validate([

        'logo'=>'required|image|max:2048'

    ]);

    $setting = Setting::first();

    if(!$setting){

        $setting = Setting::create([

            'institution_name'=>'SIGAR',

            'email'=>'',

            'language'=>'pt',

            'timezone'=>'Africa/Luanda',

            'currency'=>'AOA'

        ]);

    }

    if($setting->logo){

        Storage::disk('public')->delete($setting->logo);

    }

    $path = $request
        ->file('logo')
        ->store('logos','public');

    $setting->logo = $path;

    $setting->save();

    return response()->json([

        'success'=>true,

        'message'=>'Logótipo actualizado.',

        'logo'=>asset('storage/'.$path)

    ]);
}

public function backup()
{
    $connection = config('database.default');
    $db = config("database.connections.$connection");

    // Em SQLite a cópia de segurança é o próprio ficheiro da base de dados.
    if (($db['driver'] ?? null) === 'sqlite') {
        $source = $db['database'];

        if (!is_file($source)) {
            return response()->json(['success' => false, 'message' => 'Base de dados não encontrada.'], 500);
        }

        return response()->download($source, 'backup_' . now()->format('Y_m_d_H_i_s') . '.sqlite');
    }

    $filename = 'backup_' . now()->format('Y_m_d_H_i_s') . '.sql';
    $path = storage_path('app/' . $filename);

    // A palavra-passe é passada por variável de ambiente, e não na linha de comandos.
    $command = sprintf(
        'MYSQL_PWD=%s mysqldump -h %s -P %s -u %s %s > %s 2>&1',
        escapeshellarg((string) ($db['password'] ?? '')),
        escapeshellarg((string) ($db['host'] ?? '127.0.0.1')),
        escapeshellarg((string) ($db['port'] ?? '3306')),
        escapeshellarg((string) ($db['username'] ?? 'root')),
        escapeshellarg((string) ($db['database'] ?? '')),
        escapeshellarg($path)
    );

    if (PHP_OS_FAMILY === 'Windows') {
        // Em Windows (XAMPP/Laragon) a sintaxe VAR=valor não existe.
        putenv('MYSQL_PWD=' . ($db['password'] ?? ''));
        $command = sprintf(
            'mysqldump -h %s -P %s -u %s %s > %s',
            escapeshellarg((string) ($db['host'] ?? '127.0.0.1')),
            escapeshellarg((string) ($db['port'] ?? '3306')),
            escapeshellarg((string) ($db['username'] ?? 'root')),
            escapeshellarg((string) ($db['database'] ?? '')),
            escapeshellarg($path)
        );
    }

    exec($command, $output, $exitCode);

    if ($exitCode !== 0 || !is_file($path) || filesize($path) === 0) {
        @unlink($path);

        return response()->json([
            'success' => false,
            'message' => 'Não foi possível gerar a cópia de segurança. Confirme que o mysqldump está instalado e acessível.',
        ], 500);
    }

    return response()->download($path)->deleteFileAfterSend(true);
}
}

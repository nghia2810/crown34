const ThreeScene = () => {
    const mountRef = React.useRef(null);
    React.useEffect(() => {
        const currentMount = mountRef.current;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ canvas: currentMount, antialias: true, alpha: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        camera.position.z = 10;
        const starGeometry = new THREE.SphereGeometry(1.5, 64, 64);
        const starMaterial = new THREE.MeshBasicMaterial({ color: 0xADD8E6, transparent: true, opacity: 0.9 });
        const star = new THREE.Mesh(starGeometry, starMaterial);
        const coronaGeometry = new THREE.SphereGeometry(1.7, 64, 64);
        const coronaMaterial = new THREE.MeshBasicMaterial({ color: 0x00BFFF, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending });
        const corona = new THREE.Mesh(coronaGeometry, coronaMaterial);
        const starGroup = new THREE.Group();
        starGroup.add(star);
        starGroup.add(corona);
        scene.add(starGroup);
        
        const starfieldGeometry = new THREE.BufferGeometry();
        const starfieldCount = 8000;
        const starfieldPos = new Float32Array(starfieldCount * 3);
        for(let i = 0; i < starfieldCount * 3; i++) { starfieldPos[i] = (Math.random() - 0.5) * 100; }
        starfieldGeometry.setAttribute('position', new THREE.BufferAttribute(starfieldPos, 3));
        
        function createStarTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 64;
            canvas.height = 64;
            const context = canvas.getContext('2d');
            const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
            gradient.addColorStop(0, 'rgba(255,255,255,1)');
            gradient.addColorStop(0.2, 'rgba(255,255,255,0.8)');
            gradient.addColorStop(1, 'rgba(255,255,255,0)');
            context.fillStyle = gradient;
            context.fillRect(0, 0, 64, 64);
            return new THREE.CanvasTexture(canvas);
        }

        const starfieldMaterial = new THREE.PointsMaterial({
            size: 0.25,
            map: createStarTexture(),
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });
        const starfield = new THREE.Points(starfieldGeometry, starfieldMaterial);
        scene.add(starfield);

        const nebulaGeometry = new THREE.BufferGeometry();
        const nebulaCount = 200;
        const nebulaPos = new Float32Array(nebulaCount * 3);
        const nebulaColors = new Float32Array(nebulaCount * 3);
        const nebulaColor = new THREE.Color();
        for(let i = 0; i < nebulaCount; i++) {
            const i3 = i * 3;
            nebulaPos[i3] = (Math.random() - 0.5) * 50;
            nebulaPos[i3 + 1] = (Math.random() - 0.5) * 30;
            nebulaPos[i3 + 2] = (Math.random() - 0.5) * 30 - 20;
            nebulaColor.set(Math.random() > 0.5 ? 0x8A2BE2 : 0x00BFFF);
            nebulaColor.toArray(nebulaColors, i3);
        }
        nebulaGeometry.setAttribute('position', new THREE.BufferAttribute(nebulaPos, 3));
        nebulaGeometry.setAttribute('color', new THREE.BufferAttribute(nebulaColors, 3));
        
        function createNebulaTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 128;
            canvas.height = 128;
            const context = canvas.getContext('2d');
            const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
            gradient.addColorStop(0, 'rgba(255,255,255,1)');
            gradient.addColorStop(0.2, 'rgba(255,255,255,0.7)');
            gradient.addColorStop(0.5, 'rgba(255,255,255,0.2)');
            gradient.addColorStop(1, 'rgba(255,255,255,0)');
            context.fillStyle = gradient;
            context.fillRect(0, 0, 128, 128);
            return new THREE.CanvasTexture(canvas);
        }

        const nebulaMaterial = new THREE.PointsMaterial({
            size: 15,
            map: createNebulaTexture(),
            transparent: true,
            blending: THREE.AdditiveBlending,
            opacity: 0.2,
            vertexColors: true,
            depthWrite: false,
        });
        const nebula = new THREE.Points(nebulaGeometry, nebulaMaterial);
        scene.add(nebula);

        let mouseX = 0, mouseY = 0;
        const onDocumentMouseMove = (event) => {
            mouseX = (event.clientX - window.innerWidth / 2) / 100;
            mouseY = (event.clientY - window.innerHeight / 2) / 100;
        };
        document.addEventListener('mousemove', onDocumentMouseMove);
        const clock = new THREE.Clock();
        const animate = () => {
            requestAnimationFrame(animate);
            const elapsedTime = clock.getElapsedTime();
            starGroup.rotation.y = elapsedTime * 0.1;
            starGroup.rotation.x = elapsedTime * 0.05;
            nebula.rotation.y = elapsedTime * 0.02;
            camera.position.x += (mouseX - camera.position.x) * 0.02;
            camera.position.y += (-mouseY - camera.position.y) * 0.02;
            camera.lookAt(scene.position);
            renderer.render(scene, camera);
        };
        animate();
        const handleResize = () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        };
        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
            document.removeEventListener('mousemove', onDocumentMouseMove);
        };
    }, []);
    return <canvas ref={mountRef} id="bg-canvas" />;
};

const GalaxyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#00BFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a10 10 0 1 0 10 10" /><path d="M12 12a5 5 0 1 0-5-5" /><path d="M12 12a2 2 0 1 0-2-2" /><path d="M12 22a10 10 0 0 0 10-10" />
    </svg>
);

const CustomSelect = ({ options, placeholder, value, onChange }) => {
    const [isOpen, setIsOpen] = React.useState(false);
    const selectRef = React.useRef(null);
    const handleOptionClick = (optionValue) => {
        onChange(optionValue);
        setIsOpen(false);
    };
    React.useEffect(() => {
        const handleClickOutside = (event) => {
            if (selectRef.current && !selectRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [selectRef]);
    const displayValue = options.find(opt => opt.value === value)?.label || placeholder;
    return (
        <div className="relative w-full" ref={selectRef}>
            <button type="button" onClick={() => setIsOpen(!isOpen)} className="w-full p-3 text-left rounded-lg custom-select-trigger">
                <span className={value ? 'text-white' : 'text-gray-400'}>{displayValue}</span>
            </button>
            {isOpen && (
                <div className="custom-select-panel">
                    {options.map((option) => (
                        <div key={option.value} onClick={() => handleOptionClick(option.value)} className="custom-select-option">
                            {option.label}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const RegisterForm = () => {
    const [formData, setFormData] = React.useState({
        firstName: '',
        lastName: '',
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        day: '',
        month: '',
        year: '',
        gender: ''
    });
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState('');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        setError('');
    };

    const handleSelectChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        setError('');
    };

    const validateForm = () => {
        if (!formData.firstName.trim()) {
            throw new Error('Vui lòng nhập họ');
        }
        if (!formData.lastName.trim()) {
            throw new Error('Vui lòng nhập tên');
        }
        if (!formData.username.trim()) {
            throw new Error('Vui lòng nhập tên người dùng');
        }
        if (formData.username.length < 3) {
            throw new Error('Tên người dùng phải có ít nhất 3 ký tự');
        }
        if (!window.CosmicAPI.Utils.validateEmail(formData.email)) {
            throw new Error('Email không hợp lệ');
        }
        if (formData.password.length < 6) {
            throw new Error('Mật khẩu phải có ít nhất 6 ký tự');
        }
        if (formData.password !== formData.confirmPassword) {
            throw new Error('Mật khẩu không khớp');
        }
        if (!formData.day || !formData.month || !formData.year) {
            throw new Error('Vui lòng chọn đầy đủ ngày sinh');
        }
        if (!formData.gender) {
            throw new Error('Vui lòng chọn giới tính');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            validateForm();

            const dateOfBirth = new Date(formData.year, formData.month - 1, formData.day);
            
            const userData = {
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                username: formData.username.trim().toLowerCase(),
                email: formData.email.trim().toLowerCase(),
                password: formData.password,
                dateOfBirth: dateOfBirth.toISOString(),
                gender: formData.gender
            };

            const response = await window.CosmicAPI.authService.register(userData);

            if (response.success) {
                window.CosmicAPI.Utils.showToast('Đăng ký thành công! Kiểm tra email để xác thực tài khoản.', 'success');
                
                // Redirect to home page after short delay
                setTimeout(() => {
                    window.location.href = '/home.html';
                }, 2000);
            }
        } catch (error) {
            const errorMessage = error.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.';
            setError(errorMessage);
            window.CosmicAPI.Utils.showToast(errorMessage, 'error');
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        // Check if user is already logged in
        if (window.CosmicAPI && window.CosmicAPI.authService.isLoggedIn()) {
            window.location.href = '/home.html';
        }
    }, []);

    const currentYear = new Date().getFullYear();
    const yearOptions = Array.from({ length: 100 }, (_, i) => ({ value: currentYear - i, label: currentYear - i }));
    const monthOptions = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: `Tháng ${i + 1}` }));
    const dayOptions = Array.from({ length: 31 }, (_, i) => ({ value: i + 1, label: i + 1 }));
    const genderOptions = [ 
        { value: 'male', label: 'Nam' }, 
        { value: 'female', label: 'Nữ' }, 
        { value: 'other', label: 'Khác' },
        { value: 'prefer_not_to_say', label: 'Không muốn nói' }
    ];

    return (
        <div className="w-full max-w-md p-6 sm:p-8 space-y-6 rounded-2xl shadow-2xl form-container">
            <div className="text-center space-y-2">
                <div className="flex justify-center"><GalaxyIcon /></div>
                <h1 className="text-3xl font-bold text-white">Khởi Tạo Hành Trình</h1>
                <p className="text-gray-300">Gia nhập vào vũ trụ của chúng tôi</p>
            </div>
            
            <form onSubmit={handleSubmit} className="w-full space-y-4">
                {error && (
                    <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-200 text-sm">
                        {error}
                    </div>
                )}
                
                <div className="flex flex-col sm:flex-row gap-4">
                    <input 
                        type="text" 
                        name="firstName"
                        placeholder="Họ" 
                        className="w-full p-3 rounded-lg form-input"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        disabled={loading}
                        required
                    />
                    <input 
                        type="text" 
                        name="lastName"
                        placeholder="Tên" 
                        className="w-full p-3 rounded-lg form-input"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        disabled={loading}
                        required
                    />
                </div>
                
                <input 
                    type="text" 
                    name="username"
                    placeholder="Tên người dùng (ít nhất 3 ký tự)" 
                    className="w-full p-3 rounded-lg form-input"
                    value={formData.username}
                    onChange={handleInputChange}
                    disabled={loading}
                    required
                />
                
                <div>
                    <label className="text-sm text-gray-400 mb-1 block">Ngày sinh</label>
                    <div className="flex gap-2 sm:gap-4">
                        <CustomSelect 
                            options={dayOptions} 
                            placeholder="Ngày" 
                            value={formData.day} 
                            onChange={(val) => handleSelectChange('day', val)} 
                        />
                        <CustomSelect 
                            options={monthOptions} 
                            placeholder="Tháng" 
                            value={formData.month} 
                            onChange={(val) => handleSelectChange('month', val)} 
                        />
                        <CustomSelect 
                            options={yearOptions} 
                            placeholder="Năm" 
                            value={formData.year} 
                            onChange={(val) => handleSelectChange('year', val)} 
                        />
                    </div>
                </div>
                
                <div>
                    <label className="text-sm text-gray-400 mb-1 block">Giới tính</label>
                    <CustomSelect 
                        options={genderOptions} 
                        placeholder="Chọn giới tính" 
                        value={formData.gender} 
                        onChange={(val) => handleSelectChange('gender', val)} 
                    />
                </div>
                
                <input 
                    type="email" 
                    name="email"
                    placeholder="Nhập email của bạn" 
                    className="w-full p-3 rounded-lg form-input"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={loading}
                    required
                />
                
                <input 
                    type="password" 
                    name="password"
                    placeholder="Tạo mật khẩu mới (ít nhất 6 ký tự)" 
                    className="w-full p-3 rounded-lg form-input"
                    value={formData.password}
                    onChange={handleInputChange}
                    disabled={loading}
                    required
                />
                
                <input 
                    type="password" 
                    name="confirmPassword"
                    placeholder="Nhập lại mật khẩu" 
                    className="w-full p-3 rounded-lg form-input"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    disabled={loading}
                    required
                />
                
                <button 
                    type="submit"
                    className="w-full p-3 rounded-lg font-bold form-button disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 !mt-6"
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Đang tạo tài khoản...
                        </>
                    ) : (
                        'Tạo Tài Khoản'
                    )}
                </button>
                
                <p className="text-center text-gray-300 text-sm !mt-4">
                    Đã có tài khoản? 
                    <a href="./login.html" className="font-semibold form-link transition hover:underline ml-1">
                        Đăng nhập ngay
                    </a>
                </p>
            </form>
        </div>
    );
};

const App = () => {
    return (
        <>
            <ThreeScene />
            <RegisterForm />
        </>
    );
};

ReactDOM.render(<App />, document.getElementById('root'));
